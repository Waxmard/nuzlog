.PHONY: ios

IOS_DEVICE ?= Gengar Phone
IOS_BUNDLE_ID ?= com.maxwellward.nuzlog

ios:
	@test -n "$(strip $(IOS_DEVICE))" || { echo 'Set IOS_DEVICE to a paired device name or identifier.' >&2; exit 1; }
	npm run build
	npx cap sync ios
	xcrun xcodebuild -project ios/App/App.xcodeproj -scheme App -configuration Release -destination 'generic/platform=iOS' -derivedDataPath ios/DerivedData -allowProvisioningUpdates MARKETING_VERSION="$$(node -p "require('./package.json').version")" build
	xcrun devicectl list devices --timeout 10
	xcrun devicectl device install app --device "$(IOS_DEVICE)" ios/DerivedData/Build/Products/Release-iphoneos/App.app
	xcrun devicectl device process launch --device "$(IOS_DEVICE)" "$(IOS_BUNDLE_ID)"

verify-%:
	bash scripts/verify.sh $*
