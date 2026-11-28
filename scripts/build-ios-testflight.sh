#!/bin/bash
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
APP_DIR="$ROOT"
missing=''
for name in APPLE_TEAM_ID IOS_BUNDLE_ID IOS_BUILD_NUMBER ASC_KEY_ID ASC_ISSUER_ID ASC_PRIVATE_KEY APPLE_CERTIFICATE_P12_BASE64 APPLE_CERTIFICATE_PASSWORD APPLE_DEVELOPMENT_CERTIFICATE_P12_BASE64 APPLE_DEVELOPMENT_CERTIFICATE_PASSWORD; do
  if [[ -z "${!name:-}" ]]; then
    missing="$missing $name"
  fi
done
if [[ -n "$missing" ]]; then
  printf 'Missing required environment variable(s):%s\n' "$missing" >&2
  exit 1
fi

MARKETING_VERSION="$(node -p 'require(process.argv[1]).version' "$APP_DIR/package.json")"
if [[ ! "$MARKETING_VERSION" =~ ^[0-9]+\.[0-9]+\.[0-9]+$ ]]; then
  printf 'Invalid MARKETING_VERSION: %s\n' "$MARKETING_VERSION" >&2
  exit 1
fi
if [[ ! "$IOS_BUILD_NUMBER" =~ ^[0-9]+(\.[0-9]+){0,2}$ ]]; then
  printf 'Invalid IOS_BUILD_NUMBER: %s\n' "$IOS_BUILD_NUMBER" >&2
  exit 1
fi

umask 077
WORK_DIR="$(mktemp -d "${RUNNER_TEMP:-/tmp}/ios-testflight.XXXXXX")"
KEYCHAIN_PATH="$WORK_DIR/build.keychain-db"
existing_keychains=()
restore_keychains=0
cleanup() {
  if [[ "$restore_keychains" == 1 ]]; then
    security list-keychains -d user -s ${existing_keychains[@]+"${existing_keychains[@]}"} >/dev/null 2>&1 || echo 'Could not restore the keychain search list.' >&2
  fi
  security delete-keychain "$KEYCHAIN_PATH" >/dev/null 2>&1 || true
  rm -rf "$WORK_DIR"
}
trap cleanup EXIT

keychain_list="$(security list-keychains -d user)"
while IFS= read -r line; do
  trimmed="${line#"${line%%[![:space:]]*}"}"
  trimmed="${trimmed%\"}"
  trimmed="${trimmed#\"}"
  if [[ -n "$trimmed" ]]; then
    existing_keychains+=("$trimmed")
  fi
done <<< "$keychain_list"

KEYCHAIN_PASSWORD="$(openssl rand -hex 24)"
printf '%s' "$APPLE_CERTIFICATE_P12_BASE64" | base64 --decode >"$WORK_DIR/dist.p12"
printf '%s' "$APPLE_DEVELOPMENT_CERTIFICATE_P12_BASE64" | base64 --decode >"$WORK_DIR/development.p12"
security create-keychain -p "$KEYCHAIN_PASSWORD" "$KEYCHAIN_PATH"
security set-keychain-settings -lut 21600 "$KEYCHAIN_PATH"
security unlock-keychain -p "$KEYCHAIN_PASSWORD" "$KEYCHAIN_PATH"
restore_keychains=1
security list-keychains -d user -s "$KEYCHAIN_PATH" ${existing_keychains[@]+"${existing_keychains[@]}"}
security import "$WORK_DIR/dist.p12" -k "$KEYCHAIN_PATH" -P "$APPLE_CERTIFICATE_PASSWORD" -T /usr/bin/codesign -t cert -f pkcs12
security import "$WORK_DIR/development.p12" -k "$KEYCHAIN_PATH" -P "$APPLE_DEVELOPMENT_CERTIFICATE_PASSWORD" -T /usr/bin/codesign -t cert -f pkcs12
security set-key-partition-list -S apple-tool:,apple:,codesign: -s -k "$KEYCHAIN_PASSWORD" "$KEYCHAIN_PATH"

identities="$(security find-identity -v -p codesigning "$KEYCHAIN_PATH")"
if [[ ! "$identities" =~ \"(Apple\ Development|iPhone\ Developer):\  ]]; then
  echo 'No valid Apple Development signing identity in the build keychain; supply an existing development certificate with its private key.' >&2
  exit 1
fi

cd "$APP_DIR"
npm run build
npx cap sync ios
xcode_container=(-project ios/App/App.xcodeproj)
SCHEME=App
PRODUCT=App

AUTH_KEY_PATH="$WORK_DIR/AuthKey_${ASC_KEY_ID}.p8"
printf '%s\n' "$ASC_PRIVATE_KEY" >"$AUTH_KEY_PATH"
EXPORT_OPTIONS_PLIST="$WORK_DIR/ExportOptions.plist"
cat >"$EXPORT_OPTIONS_PLIST" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0">
<dict>
  <key>destination</key>
  <string>export</string>
  <key>manageAppVersionAndBuildNumber</key>
  <false/>
  <key>method</key>
  <string>app-store-connect</string>
  <key>signingStyle</key>
  <string>automatic</string>
  <key>teamID</key>
  <string>${APPLE_TEAM_ID}</string>
</dict>
</plist>
EOF

ARCHIVE_PATH="$WORK_DIR/$PRODUCT.xcarchive"
EXPORT_PATH="$WORK_DIR/export"
xcrun xcodebuild \
  "${xcode_container[@]}" \
  -scheme "$SCHEME" \
  -configuration Release \
  -destination 'generic/platform=iOS' \
  -archivePath "$ARCHIVE_PATH" \
  DEVELOPMENT_TEAM="$APPLE_TEAM_ID" \
  MARKETING_VERSION="$MARKETING_VERSION" \
  CURRENT_PROJECT_VERSION="$IOS_BUILD_NUMBER" \
  -allowProvisioningUpdates \
  -authenticationKeyPath "$AUTH_KEY_PATH" \
  -authenticationKeyID "$ASC_KEY_ID" \
  -authenticationKeyIssuerID "$ASC_ISSUER_ID" \
  archive

archive_bundle_id="$(/usr/libexec/PlistBuddy -c 'Print :ApplicationProperties:CFBundleIdentifier' "$ARCHIVE_PATH/Info.plist")"
if [[ "$archive_bundle_id" != "$IOS_BUNDLE_ID" ]]; then
  printf 'Archive bundle ID %s does not match IOS_BUNDLE_ID %s\n' "$archive_bundle_id" "$IOS_BUNDLE_ID" >&2
  exit 1
fi

xcrun xcodebuild \
  -exportArchive \
  -archivePath "$ARCHIVE_PATH" \
  -exportOptionsPlist "$EXPORT_OPTIONS_PLIST" \
  -exportPath "$EXPORT_PATH" \
  -allowProvisioningUpdates \
  -authenticationKeyPath "$AUTH_KEY_PATH" \
  -authenticationKeyID "$ASC_KEY_ID" \
  -authenticationKeyIssuerID "$ASC_ISSUER_ID"

IPA_PATH="$EXPORT_PATH/$PRODUCT.ipa"
if [[ ! -f "$IPA_PATH" ]]; then
  printf 'Expected exported IPA not found: %s\n' "$IPA_PATH" >&2
  exit 1
fi
API_PRIVATE_KEYS_DIR="$WORK_DIR" xcrun altool \
  --upload-app \
  -f "$IPA_PATH" \
  --type ios \
  --apiKey "$ASC_KEY_ID" \
  --apiIssuer "$ASC_ISSUER_ID"

