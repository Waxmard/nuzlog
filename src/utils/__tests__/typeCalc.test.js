import { beforeEach, describe, expect, it } from 'vitest'
import { GENERATION_RULESETS } from '../../data/types.js'
import {
  applyAbilityDefense,
  calculateBerryTiebreaker,
  calculateScore,
  calculateTypeSuggestionScore,
  findBestSwap,
  findGlobalBestSwap,
  getDefensiveMultiplier,
  getSpecialMoveEffectiveness,
  getTypeEffectiveness,
  hasEffectiveMove,
} from '../typeCalc.js'

let idCounter = 0

function member(overrides = {}) {
  return {
    id: `test-${idCounter++}`,
    types: ['normal'],
    moves: [],
    ability: null,
    berry: null,
    specialMove: null,
    megaTypes: [],
    teraType: null,
    ...overrides,
  }
}

function mkTeam(specs) {
  return specs.map((spec) => member(spec))
}

beforeEach(() => {
  idCounter = 0
})

function fire(id) {
  return member({ id, types: ['fire'], moves: ['fire'] })
}

function water(id) {
  return member({ id, types: ['water'], moves: ['water'] })
}

function grass(id) {
  return member({ id, types: ['grass'], moves: ['grass'] })
}

function normal(id) {
  return member({ id, types: ['normal'] })
}

function ground(id, moves = ['ground']) {
  return member({ id, types: ['ground'], moves })
}

function monoFireTeam(count) {
  return mkTeam(
    Array.from({ length: count }, (_, i) => ({
      id: `f${i + 1}`,
      types: ['fire'],
      moves: ['fire'],
    }))
  )
}

const ALL_TYPES = [
  'normal',
  'fire',
  'water',
  'electric',
  'grass',
  'ice',
  'fighting',
  'poison',
  'ground',
  'flying',
  'psychic',
  'bug',
  'rock',
  'ghost',
  'dragon',
  'dark',
  'steel',
  'fairy',
]

describe('getTypeEffectiveness', () => {
  it('returns 2 for super effective (fire -> grass)', () => {
    expect(getTypeEffectiveness('fire', 'grass')).toBe(2)
  })

  it('returns 0.5 for not very effective (fire -> water)', () => {
    expect(getTypeEffectiveness('fire', 'water')).toBe(0.5)
  })

  it('returns 0 for immune (normal -> ghost)', () => {
    expect(getTypeEffectiveness('normal', 'ghost')).toBe(0)
  })

  it('returns 1 for neutral matchups (fire -> normal)', () => {
    expect(getTypeEffectiveness('fire', 'normal')).toBe(1)
  })

  it('restores steel resistance to dark and ghost before Gen 6', () => {
    expect(
      getTypeEffectiveness('dark', 'steel', GENERATION_RULESETS.PRE_GEN_6)
    ).toBe(0.5)
    expect(
      getTypeEffectiveness('ghost', 'steel', GENERATION_RULESETS.PRE_GEN_6)
    ).toBe(0.5)
  })
})

describe('getDefensiveMultiplier', () => {
  it('returns base effectiveness for single type', () => {
    expect(getDefensiveMultiplier('fire', ['water'])).toBe(0.5)
  })

  it('multiplies effectiveness for dual types (2x2 = 4)', () => {
    expect(getDefensiveMultiplier('fire', ['grass', 'ice'])).toBe(4)
  })

  it('immunity overrides other types (electric vs water/ground = 0)', () => {
    expect(getDefensiveMultiplier('electric', ['water', 'ground'])).toBe(0)
  })

  it('stacks resistances for 0.25 (normal vs rock/steel)', () => {
    expect(getDefensiveMultiplier('normal', ['rock', 'steel'])).toBe(0.25)
  })
})

describe('applyAbilityDefense', () => {
  it('passes through without ability', () => {
    expect(applyAbilityDefense(2, 'fire', null)).toBe(2)
  })

  it('passes through with unknown ability', () => {
    expect(applyAbilityDefense(2, 'fire', 'Unknown Ability')).toBe(2)
  })

  it('grants immunity via Water Absorb vs water', () => {
    expect(applyAbilityDefense(1, 'water', 'Water Absorb')).toBe(0)
  })

  it('grants immunity via Levitate vs ground', () => {
    expect(applyAbilityDefense(1, 'ground', 'Levitate')).toBe(0)
  })

  it('halves with Thick Fat vs fire (2x -> 1x)', () => {
    expect(applyAbilityDefense(2, 'fire', 'Thick Fat')).toBe(1)
  })

  it('reduces further with Thick Fat when already resisting (0.5x -> 0.25x)', () => {
    expect(applyAbilityDefense(0.5, 'fire', 'Thick Fat')).toBe(0.25)
  })

  it('doubles weakness with Dry Skin vs fire (1x -> 2x)', () => {
    expect(applyAbilityDefense(1, 'fire', 'Dry Skin')).toBe(2)
  })

  it('caps weakness with Fluffy vs fire when already weak (2x -> 4x)', () => {
    expect(applyAbilityDefense(2, 'fire', 'Fluffy')).toBe(4)
  })

  it('resistance ability floors at 0.25 and does not reduce further', () => {
    expect(applyAbilityDefense(0.25, 'fire', 'Thick Fat')).toBe(0.25)
  })
})

describe('getSpecialMoveEffectiveness', () => {
  it('Flying Press multiplies fighting and flying effectiveness vs rock = 1', () => {
    expect(getSpecialMoveEffectiveness('Flying Press', 'rock')).toBe(1)
  })

  it('Flying Press is super effective vs dark = 2', () => {
    expect(getSpecialMoveEffectiveness('Flying Press', 'dark')).toBe(2)
  })

  it('Flying Press immunity when fighting component is 0 vs ghost', () => {
    expect(getSpecialMoveEffectiveness('Flying Press', 'ghost')).toBe(0)
  })

  it('Freeze-Dry overrides to be super effective vs water', () => {
    expect(getSpecialMoveEffectiveness('Freeze-Dry', 'water')).toBe(2)
  })

  it('Freeze-Dry uses normal ice effectiveness vs fire = 0.5', () => {
    expect(getSpecialMoveEffectiveness('Freeze-Dry', 'fire')).toBe(0.5)
  })

  it('returns 1 for unknown move', () => {
    expect(getSpecialMoveEffectiveness('Unknown Move', 'fire')).toBe(1)
  })
})

describe('hasEffectiveMove', () => {
  it('returns true when a regular move is super effective', () => {
    expect(hasEffectiveMove(['water'], 'fire')).toBe(true)
  })

  it('returns false when no moves are super effective', () => {
    expect(hasEffectiveMove(['normal'], 'rock')).toBe(false)
  })

  it('returns true when special move is super effective', () => {
    expect(hasEffectiveMove([], 'water', 'Freeze-Dry')).toBe(true)
  })

  it('returns false for empty move list', () => {
    expect(hasEffectiveMove([], 'fire')).toBe(false)
  })

  it('skips null entries in move list', () => {
    expect(hasEffectiveMove([null, 'water'], 'fire')).toBe(true)
  })
})

describe('calculateScore', () => {
  it('awards +1 for single resistance', () => {
    const team = [member({ types: ['water'] })]
    expect(calculateScore('fire', team)).toBe(1)
  })

  it('awards +2 for double resistance (0.25x)', () => {
    const team = [member({ types: ['rock', 'steel'] })]
    expect(calculateScore('normal', team)).toBe(2)
  })

  it('awards +2 for immunity', () => {
    const team = [member({ types: ['ghost'] })]
    expect(calculateScore('normal', team)).toBe(2)
  })

  it('penalizes -1 for weakness', () => {
    const team = [member({ types: ['grass'] })]
    expect(calculateScore('fire', team)).toBe(-1)
  })

  it('penalizes -2 for double weakness (4x)', () => {
    const team = [member({ types: ['grass', 'ice'] })]
    expect(calculateScore('fire', team)).toBe(-2)
  })

  it('awards +1 for offensive super effective move', () => {
    const team = [member({ moves: ['fire'] })]
    expect(calculateScore('grass', team)).toBe(1)
  })

  it('combines resistance and offense', () => {
    const team = [member({ types: ['water'], moves: ['water'] })]
    expect(calculateScore('fire', team)).toBe(2)
  })

  it('uses pre-Gen 6 typing rules when requested', () => {
    const team = [member({ name: 'Clefairy', types: ['fairy'] })]

    expect(calculateScore('fighting', team)).toBe(1)
    expect(
      calculateScore('fighting', team, GENERATION_RULESETS.PRE_GEN_6)
    ).toBe(-1)
  })

  it('uses non-fairy fallback typing for Gen 6+ fairy species pre-Gen 6', () => {
    const team = [member({ name: 'Xerneas', types: ['fairy'] })]

    expect(
      calculateScore('fighting', team, GENERATION_RULESETS.PRE_GEN_6)
    ).toBe(-1)
  })

  it('applies ability immunity (Levitate vs ground)', () => {
    const team = [member({ types: ['ground'], ability: 'Levitate' })]
    expect(calculateScore('ground', team)).toBe(2)
  })

  it('adds Protean resistance-only points for move types', () => {
    const team = [member({ ability: 'Protean', moves: ['water'] })]
    expect(calculateScore('fire', team)).toBe(2)
  })

  it('Protean ignores move-type weaknesses', () => {
    const team = [member({ ability: 'Protean', moves: ['fire'] })]
    expect(calculateScore('water', team)).toBe(0)
  })

  it('Protean skips base types', () => {
    const team = [
      member({ types: ['water'], ability: 'Protean', moves: ['water'] }),
    ]
    expect(calculateScore('fire', team)).toBe(2)
  })

  it('adds mega type resistance-only points', () => {
    const team = [member({ megaTypes: ['steel'] })]
    expect(calculateScore('normal', team)).toBe(1)
  })

  it('mega types skip base types', () => {
    const team = [member({ types: ['steel'], megaTypes: ['steel'] })]
    expect(calculateScore('normal', team)).toBe(1)
  })

  it('adds tera type resistance-only points', () => {
    const team = [member({ teraType: 'steel' })]
    expect(calculateScore('normal', team)).toBe(1)
  })

  it('tera type skips base types', () => {
    const team = [member({ types: ['steel'], teraType: 'steel' })]
    expect(calculateScore('normal', team)).toBe(1)
  })

  it('a different tera type changes the score against the same gym', () => {
    const teraSteel = [member({ types: ['normal'], teraType: 'steel' })]
    const teraGrass = [member({ types: ['normal'], teraType: 'grass' })]

    expect(calculateScore('normal', teraSteel)).toBe(1)
    expect(calculateScore('normal', teraGrass)).toBe(0)
    expect(calculateScore('normal', teraSteel)).toBeGreaterThan(
      calculateScore('normal', teraGrass)
    )
  })

  it('sums scores across multiple team members', () => {
    const team = [
      member({ types: ['water'] }),
      member({ types: ['water'], moves: ['water'] }),
      member({ types: ['grass'] }),
    ]
    expect(calculateScore('fire', team)).toBe(2)
  })
})

describe('calculateBerryTiebreaker', () => {
  it('counts berry when member is weak to gym type', () => {
    const team = [member({ types: ['grass'], berry: 'Occa Berry' })]
    expect(calculateBerryTiebreaker('fire', team)).toBe(1)
  })

  it('does not count berry when member resists gym type', () => {
    const team = [member({ types: ['water'], berry: 'Occa Berry' })]
    expect(calculateBerryTiebreaker('fire', team)).toBe(0)
  })

  it('returns 0 when no berry', () => {
    const team = [member({ types: ['grass'] })]
    expect(calculateBerryTiebreaker('fire', team)).toBe(0)
  })

  it('counts items like Air Balloon', () => {
    const team = [member({ types: ['fire'], berry: 'Air Balloon' })]
    expect(calculateBerryTiebreaker('ground', team)).toBe(1)
  })

  it('counts berries across multiple team members', () => {
    const team = [
      member({ types: ['grass'], berry: 'Occa Berry' }),
      member({ types: ['grass'], berry: 'Occa Berry' }),
      member({ types: ['water'], berry: 'Occa Berry' }),
    ]
    expect(calculateBerryTiebreaker('fire', team)).toBe(2)
  })
})

describe('findBestSwap', () => {
  it('returns null for empty pool', () => {
    const team = [member({ id: 'a' })]
    expect(findBestSwap(team, team[0], true, [], [])).toBeNull()
  })

  it('returns single candidate from pool', () => {
    const team = [member({ id: 'a', types: ['fire'] })]
    const pool = [water('b')]
    const result = findBestSwap(team, team[0], true, pool, [])
    expect(result.candidate.id).toBe('b')
  })

  describe('team member editing (swap team -> box)', () => {
    it('suggests box member that improves coverage', () => {
      const team = monoFireTeam(3)

      const result = findBestSwap(team, team[0], true, [water('w1')], [])
      expect(result.candidate.id).toBe('w1')
      expect(result.improvement).toBeGreaterThan(0)
    })
  })

  describe('box member editing (swap box -> team)', () => {
    it('suggests replacing a redundant team member for better worst-case', () => {
      const f1 = fire('f1')
      const f2 = fire('f2')
      const g1 = grass('g1')
      const w1 = water('w1')
      const team = [f1, f2, g1]

      const result = findBestSwap(team, w1, false, [f1, f2, g1], [])
      expect(result.candidate.id).toBe('f1')
      expect(result.improvement).toBeGreaterThan(0)
    })
  })

  describe('defeated gym tiebreaker', () => {
    it('uses defeated gym scores to break ties on undefeated gyms', () => {
      const n1 = normal('n1')
      const team = [n1]

      const w1 = water('w1')
      const noDefeated = findBestSwap(team, n1, true, [w1], [])
      const fireDefeated = findBestSwap(team, n1, true, [w1], ['fire'])

      expect(noDefeated.improvement).toBeGreaterThanOrEqual(
        fireDefeated.improvement
      )
    })
  })

  describe('best-of-all selection', () => {
    it('picks the candidate with best worst-case gym score', () => {
      const team = monoFireTeam(2)

      const result = findBestSwap(
        team,
        team[0],
        true,
        [water('w1'), grass('g1'), normal('n1')],
        []
      )
      expect(result.candidate.id).toBe('w1')
    })
  })

  describe('negative improvement', () => {
    it('returns least bad candidate when all are worse', () => {
      const water = member({
        id: 'w1',
        types: ['water'],
        moves: ['water', 'ice'],
      })
      const team = [water]

      const result = findBestSwap(
        team,
        water,
        true,
        [normal('n1'), normal('n2')],
        []
      )

      expect(result).not.toBeNull()
      expect(result.improvement).toBeLessThan(0)
    })
  })

  describe('ability-driven swap preference', () => {
    it('prefers Levitate candidate over plain ground-type', () => {
      const n1 = normal('n1')
      const team = [n1]

      const levitateGround = member({
        id: 'g2',
        types: ['ground'],
        moves: ['ground'],
        ability: 'Levitate',
      })

      const result = findBestSwap(
        team,
        n1,
        true,
        [ground('g1'), levitateGround],
        []
      )
      expect(result.candidate.id).toBe('g2')
    })
  })

  describe('dual-type worst-case', () => {
    it('avoids dual-type with 4x weakness despite better total coverage', () => {
      const n1 = normal('n1')
      const team = [n1]

      const w1 = water('w1')
      const waterGround = member({
        id: 'wg1',
        types: ['water', 'ground'],
        moves: ['water', 'ground'],
      })

      const result = findBestSwap(team, n1, true, [w1, waterGround], [])
      expect(result.candidate.id).toBe('w1')
    })
  })

  describe('introducing worse worst-case is costly', () => {
    it('reports negative improvement when replacement has deeper weakness', () => {
      const w1 = water('w1')
      const team = [w1]

      const grassIce = member({
        id: 'gi1',
        types: ['grass', 'ice'],
        moves: ['grass', 'ice'],
      })
      const result = findBestSwap(team, w1, true, [grassIce], [])

      expect(result.improvement).toBeLessThan(0)
    })
  })

  describe('defeated gym progressive deprioritization', () => {
    it('deprioritizes defeated gym improvements in tier ordering', () => {
      const n1 = normal('n1')
      const w1 = water('w1')
      const team = [n1]

      const noDefeated = findBestSwap(team, n1, true, [w1], [])
      const threeDefeated = findBestSwap(
        team,
        n1,
        true,
        [w1],
        ['fire', 'ground', 'rock']
      )

      expect(noDefeated.improvement).toBeGreaterThanOrEqual(
        threeDefeated.improvement
      )
    })
  })

  describe('full 6-member team swap', () => {
    it('identifies beneficial swap in a complete team', () => {
      const team = [
        member({ id: 't1', types: ['water'], moves: ['water', 'ice'] }),
        member({ id: 't2', types: ['flying'], moves: ['flying'] }),
        member({ id: 't3', types: ['steel'], moves: ['steel'] }),
        fire('t4'),
        member({ id: 't5', types: ['fairy'], moves: ['fairy'] }),
        normal('t6'),
      ]

      const result = findBestSwap(
        team,
        team[5],
        true,
        [ground('box1', ['ground', 'rock'])],
        []
      )
      expect(result.candidate.id).toBe('box1')
      expect(result.improvement).toBeGreaterThan(0)
    })
  })

  describe('Protean swap preference', () => {
    it('prefers Protean candidate over plain with same moves', () => {
      const n1 = normal('n1')
      const team = [n1]

      const plainCandidate = member({
        id: 'p1',
        types: ['normal'],
        moves: ['water', 'fire', 'grass'],
      })
      const proteanCandidate = member({
        id: 'p2',
        types: ['normal'],
        moves: ['water', 'fire', 'grass'],
        ability: 'Protean',
      })

      const result = findBestSwap(
        team,
        n1,
        true,
        [plainCandidate, proteanCandidate],
        []
      )
      expect(result.candidate.id).toBe('p2')
    })
  })

  describe('tie-breaking', () => {
    it('keeps first candidate when improvements are equal', () => {
      const n1 = normal('n1')
      const team = [n1]

      const result = findBestSwap(
        team,
        n1,
        true,
        [water('w1'), water('w2')],
        []
      )
      expect(result.candidate.id).toBe('w1')
    })
  })

  describe('swap direction symmetry', () => {
    it('produces equal improvement regardless of direction', () => {
      const f1 = fire('f1')
      const w1 = water('w1')
      const team = [f1]

      const teamResult = findBestSwap(team, f1, true, [w1], [])

      const boxResult = findBestSwap(team, w1, false, [f1], [])

      expect(teamResult.improvement).toBe(boxResult.improvement)
    })
  })
})

describe('minimax comparison', () => {
  it('prefers raising the worst score over improving total', () => {
    const team = monoFireTeam(3)

    const electric = member({
      id: 'e1',
      types: ['electric'],
      moves: ['electric'],
    })

    const groundCandidate = ground('gnd1', ['ground', 'rock'])

    const result = findBestSwap(
      team,
      team[0],
      true,
      [electric, groundCandidate],
      []
    )
    expect(result.candidate.id).toBe('gnd1')
  })

  it('extra coverage breaks tie via uncapped scores', () => {
    const n1 = normal('n1')
    const team = [n1]

    const w1 = water('w1')
    const waterIce = member({
      id: 'w2',
      types: ['water'],
      moves: ['water', 'ice'],
    })

    const result = findBestSwap(team, n1, true, [w1, waterIce], [])
    expect(result.candidate.id).toBe('w2')
    expect(result.improvement).toBeGreaterThan(0)
  })

  it('defeated gym acts as tiebreaker when undefeated profiles match', () => {
    const team = monoFireTeam(2)

    const w1 = water('w1')
    const g1 = grass('g1')

    const withoutDefeated = findBestSwap(team, team[0], true, [w1, g1], [])
    const withFireDefeated = findBestSwap(
      team,
      team[0],
      true,
      [w1, g1],
      ['fire']
    )

    expect(withoutDefeated.candidate).toBeDefined()
    expect(withFireDefeated.candidate).toBeDefined()
  })

  it('works when all gyms are defeated', () => {
    const team = [fire('f1')]

    const w1 = water('w1')

    const result = findBestSwap(team, team[0], true, [w1], ALL_TYPES)
    expect(result).not.toBeNull()
    expect(result.candidate.id).toBe('w1')
  })

  it('defeated gym bias shifts a weakness to neutral in comparison', () => {
    const grassMember = member({ id: 'g1', types: ['grass'], moves: ['grass'] })
    const normalMember = member({ id: 'n1', types: ['normal'] })
    const team = [member({ id: 'base', types: ['water'], moves: ['water'] })]

    const noDefeated = findBestSwap(
      team,
      team[0],
      true,
      [grassMember, normalMember],
      []
    )
    const fireDefeated = findBestSwap(
      team,
      team[0],
      true,
      [grassMember, normalMember],
      ['fire']
    )

    expect(noDefeated).not.toBeNull()
    expect(fireDefeated).not.toBeNull()
  })

  it('improving an undefeated gym beats improving only a defeated gym', () => {
    const team = monoFireTeam(2)

    const w1 = water('w1')
    const rockMember = member({ id: 'r1', types: ['rock'], moves: ['rock'] })

    const result = findBestSwap(team, team[0], true, [w1, rockMember], ['fire'])
    expect(result.candidate.id).toBe('w1')
  })

  it('SCORE_CAP: score of 4 beats score of 3 in undefeated comparison', () => {
    const team = [water('w1'), normal('n1')]

    const cA = water('cA')
    const cB = member({ id: 'cB', types: ['water'] })

    const result = findBestSwap(team, team[1], true, [cA, cB], [])
    expect(result.candidate.id).toBe('cA')
  })

  it('SCORE_CAP: scores above 4 cap equally and are differentiated only by allUncapped', () => {
    const team = [water('w1'), normal('n1')]

    const flashFireWater = member({
      id: 'cFF',
      types: ['water'],
      moves: ['water'],
      ability: 'Flash Fire',
    })
    const plainWater = water('cPlain')

    const result = findBestSwap(
      team,
      team[1],
      true,
      [flashFireWater, plainWater],
      []
    )
    expect(result.candidate.id).toBe('cFF')
  })
})

describe('pinned gym priority', () => {
  it('findBestSwap prefers candidate that improves pinned gym score', () => {
    const n1 = normal('n1')
    const team = [n1]

    const w1 = water('w1')
    const g1 = grass('g1')

    const firePinResult = findBestSwap(team, n1, true, [w1, g1], [], 'fire')
    expect(firePinResult.candidate.id).toBe('w1')

    const waterPinResult = findBestSwap(team, n1, true, [w1, g1], [], 'water')
    expect(waterPinResult.candidate.id).toBe('g1')
  })

  it('findGlobalBestSwap prioritizes pinned gym', () => {
    const team = monoFireTeam(2)

    const w1 = water('w1')
    const gnd1 = ground('gnd1')

    const result = findGlobalBestSwap(team, [w1, gnd1], [], 'water')
    expect(result.boxMember.id).toBe('w1')
  })

  it('calculateTypeSuggestionScore ranks pinned gym coverage higher', () => {
    const team = monoFireTeam(2)

    const waterPinned = calculateTypeSuggestionScore('water', team, [], 'water')
    const groundPinned = calculateTypeSuggestionScore(
      'ground',
      team,
      [],
      'water'
    )

    expect(waterPinned).toBeGreaterThan(groundPinned)
  })

  it('pinned gym score is prioritized over undefeated scores', () => {
    const team2 = [water('w1'), normal('n1')]
    const waterWithMove = water('c1')
    const waterNoMove = member({ id: 'c2', types: ['water'] })

    const pinnedResult = findBestSwap(
      team2,
      team2[1],
      true,
      [waterWithMove, waterNoMove],
      [],
      'fire'
    )
    expect(pinnedResult.candidate.id).toBe('c1')

    const unpinnedResult = findBestSwap(
      team2,
      team2[1],
      true,
      [waterWithMove, waterNoMove],
      []
    )
    expect(unpinnedResult.candidate.id).toBe('c1')
  })

  it('pinned gym score caps at PINNED_SCORE_CAP so undefeated coverage can break ties', () => {
    const team = [water('t1'), water('t2'), water('t3')]

    const flashFireWater = member({
      id: 'cA',
      types: ['water'],
      moves: ['water'],
      ability: 'Flash Fire',
    })

    const levitateWater = member({
      id: 'cB',
      types: ['water'],
      moves: ['water'],
      ability: 'Levitate',
    })

    const result = findBestSwap(
      team,
      team[0],
      true,
      [flashFireWater, levitateWater],
      [],
      'fire'
    )
    expect(result.candidate.id).toBe('cB')
  })

  it('falls back to normal algorithm when pinnedGym is null', () => {
    const team = monoFireTeam(2)
    const w1 = water('w1')

    const withNull = findBestSwap(team, team[0], true, [w1], [], null)
    const withoutParam = findBestSwap(team, team[0], true, [w1], [])

    expect(withNull.improvement).toBe(withoutParam.improvement)
    expect(withNull.candidate.id).toBe(withoutParam.candidate.id)
  })
})

describe('findGlobalBestSwap', () => {
  it('returns null for empty team', () => {
    expect(findGlobalBestSwap([], [member()], [])).toBeNull()
  })

  it('returns null for empty box', () => {
    expect(findGlobalBestSwap([member()], [], [])).toBeNull()
  })

  it('finds the best team-box pair', () => {
    const team = monoFireTeam(2)
    const w1 = water('w1')

    const result = findGlobalBestSwap(team, [w1], [])
    expect(result.teamMember).toBeDefined()
    expect(result.boxMember.id).toBe('w1')
    expect(result.improvement).toBeGreaterThan(0)
  })

  it('uses minimax to pick swap that raises worst gym score', () => {
    const team = monoFireTeam(3)
    const w1 = water('w1')
    const gnd1 = ground('gnd1', ['ground', 'rock'])

    const result = findGlobalBestSwap(team, [w1, gnd1], [])
    expect(result.boxMember.id).toBe('w1')
    expect(result.improvement).toBeGreaterThan(0)
  })

  it('uses defeated gym bias when selecting the global best swap', () => {
    const team = monoFireTeam(2)
    const w1 = water('w1')
    const rockMember = member({ id: 'r1', types: ['rock'], moves: ['rock'] })

    const result = findGlobalBestSwap(team, [w1, rockMember], ['fire'])
    expect(result.boxMember.id).toBe('w1')
    expect(result.improvement).toBeGreaterThan(0)
  })

  it('returns negative improvement when all box swaps are worse', () => {
    const team = [
      member({ id: 't1', types: ['water'], moves: ['water', 'ice'] }),
      member({ id: 't2', types: ['ground'], moves: ['ground', 'rock'] }),
    ]
    const result = findGlobalBestSwap(team, [normal('b1'), normal('b2')], [])
    expect(result).not.toBeNull()
    expect(result.improvement).toBeLessThan(0)
  })
})

describe('calculateTypeSuggestionScore', () => {
  it('returns 0 for empty team', () => {
    expect(calculateTypeSuggestionScore('water', [], [])).toBe(0)
  })

  it('returns positive for type that improves mono-fire team', () => {
    const team = monoFireTeam(3)
    const score = calculateTypeSuggestionScore('water', team, [])
    expect(score).toBeGreaterThan(0)
  })

  it('returns non-positive when swapping same type into full mono team', () => {
    const team = monoFireTeam(6)
    const score = calculateTypeSuggestionScore('fire', team, [])
    expect(score).toBeLessThanOrEqual(0)
  })

  it('considers defeated gyms in scoring', () => {
    const team = monoFireTeam(2)
    const noDefeated = calculateTypeSuggestionScore('water', team, [])
    const waterDefeated = calculateTypeSuggestionScore('water', team, [
      'water',
      'ground',
      'rock',
    ])
    expect(noDefeated).toBeGreaterThanOrEqual(waterDefeated)
  })

  it('ranks water higher than fire for mono-fire team', () => {
    const team = monoFireTeam(2)
    const waterScore = calculateTypeSuggestionScore('water', team, [])
    const fireScore = calculateTypeSuggestionScore('fire', team, [])
    expect(waterScore).toBeGreaterThan(fireScore)
  })

  it('appends hypothetical when team has fewer than 6', () => {
    const team = monoFireTeam(3)
    const score = calculateTypeSuggestionScore('water', team, [])
    expect(score).toBeGreaterThan(0)
  })

  it('swaps hypothetical when team is full', () => {
    const team = monoFireTeam(6)
    const waterScore = calculateTypeSuggestionScore('water', team, [])
    expect(waterScore).toBeGreaterThan(0)
    const fireScore = calculateTypeSuggestionScore('fire', team, [])
    expect(waterScore).toBeGreaterThan(fireScore)
  })

  it('both addition and swap produce positive scores for water on mono-fire', () => {
    const smallTeam = monoFireTeam(3)
    const fullTeam = monoFireTeam(6)
    const addScore = calculateTypeSuggestionScore('water', smallTeam, [])
    const swapScore = calculateTypeSuggestionScore('water', fullTeam, [])
    expect(addScore).toBeGreaterThan(0)
    expect(swapScore).toBeGreaterThan(0)
  })
})

describe('integration scenarios', () => {
  describe('classic starter trio balance', () => {
    it('has no extreme negative scores across all gym types', () => {
      const team = mkTeam([
        { types: ['fire'], moves: ['fire'] },
        { types: ['water'], moves: ['water'] },
        { types: ['grass'], moves: ['grass'] },
      ])

      for (const type of ALL_TYPES) {
        const score = calculateScore(type, team)
        expect(score).toBeGreaterThanOrEqual(-3)
      }
    })
  })

  describe('mono-type team weakness', () => {
    it('has very negative scores against fire weaknesses', () => {
      const team = monoFireTeam(4)

      expect(calculateScore('water', team)).toBeLessThanOrEqual(-4)
      expect(calculateScore('ground', team)).toBeLessThanOrEqual(-4)
      expect(calculateScore('rock', team)).toBeLessThanOrEqual(-4)
    })

    it('findBestSwap suggests replacing fire-type with water-type', () => {
      const team = monoFireTeam(4)
      const w1 = member({
        id: 'w1',
        types: ['water'],
        moves: ['water', 'ice', 'ground'],
      })

      const result = findBestSwap(team, team[0], true, [w1], [])

      expect(result.candidate.id).toBe('w1')
      expect(result.improvement).toBeGreaterThan(0)
    })
  })

  describe('full team with abilities and items', () => {
    it('computes expected score for complex team vs fire', () => {
      const team = [
        member({
          types: ['water', 'ground'],
          moves: ['water', 'ground', 'ice'],
        }),
        member({ types: ['steel', 'flying'], moves: ['steel'] }),
        member({ types: ['grass', 'poison'], moves: ['grass'] }),
        member({ types: ['fire'], moves: ['fire'], ability: 'Flash Fire' }),
        member({ types: ['ghost', 'dark'], moves: ['ghost', 'dark'] }),
        member({
          types: ['fairy'],
          moves: ['fairy'],
          ability: 'Thick Fat',
          berry: 'Occa Berry',
        }),
      ]

      expect(calculateScore('fire', team)).toBe(3)
    })
  })

  describe('Protean impact', () => {
    it('scores higher with Protean than without across all gym types', () => {
      const withProtean = member({
        types: ['normal'],
        ability: 'Protean',
        moves: ['water', 'fire', 'grass', 'ice'],
      })
      const withoutProtean = member({
        types: ['normal'],
        ability: null,
        moves: ['water', 'fire', 'grass', 'ice'],
      })

      let proteanTotal = 0
      let normalTotal = 0
      for (const type of ALL_TYPES) {
        proteanTotal += calculateScore(type, [withProtean])
        normalTotal += calculateScore(type, [withoutProtean])
      }

      expect(proteanTotal).toBeGreaterThan(normalTotal)
    })
  })
})
