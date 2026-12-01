const SUPPORTED_CHAINS = ['mainnet', 'hoodi']

if (!process.env.NEXT_PUBLIC_SMOOTHING_POOL_ADDRESS) {
  throw new Error('NEXT_PUBLIC_SMOOTHING_POOL_ADDRESS is not set')
}

if (!process.env.NEXT_PUBLIC_SELECTED_CHAIN) {
  throw new Error('NEXT_PUBLIC_SELECTED_CHAIN is not set')
}

if (!SUPPORTED_CHAINS.includes(process.env.NEXT_PUBLIC_SELECTED_CHAIN)) {
  throw new Error(
    'NEXT_PUBLIC_SELECTED_CHAIN is not one of the supported chains'
  )
}

export const SELECTED_CHAIN = process.env.NEXT_PUBLIC_SELECTED_CHAIN

export const SMOOTHING_POOL_ADDRESS = process.env
  .NEXT_PUBLIC_SMOOTHING_POOL_ADDRESS as `0x${string}`

export const FEEDBACK_SCRIPT_URL =
  process.env.NEXT_PUBLIC_FEEDBACK_SCRIPT_URL

// Unix time at which Glamsterdam (EIP-7732) activates on each chain, unset
// where it has no date yet. From then on builders bid over p2p using the fee recipient
// the validator announces itself, so a validator no longer needs MEV relays
const GLAMSTERDAM_TIMESTAMPS: Record<string, number | undefined> = {
  hoodi: 1797361944, // Epoch 143616, 2026-12-15 19:12:24 UTC
}

export const isGlamsterdamActive = (nowMs = Date.now()) => {
  const forkTimestamp = GLAMSTERDAM_TIMESTAMPS[SELECTED_CHAIN]
  return forkTimestamp !== undefined && nowMs >= forkTimestamp * 1000
}

export const getBeaconChainExplorer = (
  type: 'slot' | 'validator' | 'block' | 'tx',
  endpoint: string | number
) => {
  const baseUrl =
    SELECTED_CHAIN === 'mainnet'
      ? 'https://beaconcha.in'
      : 'https://hoodi.beaconcha.in'

  return `${baseUrl}/${type}/${endpoint}`
}

// From Glamsterdam (EIP-7732) a proposal can count, and earn a reward, although
// its slot has no execution block: the builder withheld the payload. The oracle
// reports block 0 then, so the slot is linked instead of block 0
export const getProposalExplorerLink = (
  block: number | undefined,
  slot: number
) =>
  block
    ? {
        hasExecutionBlock: true,
        href: getBeaconChainExplorer('block', block),
        label: block.toString(),
      }
    : {
        hasExecutionBlock: false,
        href: getBeaconChainExplorer('slot', slot),
        label: `Slot ${slot} (no execution block)`,
      }

export const SITE_NAME = `Smooth | Dappnode's MEV Smoothing Pool | Maximize your eth staking rewards`
export const SITE_DESCRIPTION = `Elevate your Ethereum solo staking experience and maximize your rewards with Smooth. Pool your MEV rewards seamlessly with other stakers and enjoy payouts from every block. Join Dappnode's MEV Smoothing Pool today!`
export const SITE_URL = 'https://smooth.dappnode.io/'
export const MAIN_SITE_URL = 'https://dappnode.com/'

export const SOCIAL_DISCORD = 'dappnode'
export const SOCIAL_TWITTER = 'dappnode'
export const SOCIAL_GITHUB = 'dappnode'
export const SOCIAL_LINKEDIN = 'dappnode'

export const PAGES = [
  {
    name: 'Home',
    path: '/',
  },
  {
    name: 'Dashboard',
    path: '/dashboard',
  },
  {
    name: 'Donate',
    path: '/donate',
  },
  {
    name: 'Documentation',
    path: 'https://docs.dappnode.io/docs/smooth',
  },
  {
    name: 'Stats',
    path: '/stats',
  },
]

export const SOCIALS = [
  {
    name: 'LinkedIn',
    path: `https://www.linkedin.com/company/${SOCIAL_LINKEDIN}`,
  },
  {
    name: 'Discord',
    path: `https://discord.gg/${SOCIAL_DISCORD}`,
  },
  {
    name: 'GitHub',
    path: `https://github.com/${SOCIAL_GITHUB}`,
  },
  {
    name: 'Twitter',
    path: `https://twitter.com/${SOCIAL_TWITTER}`,
  },
] as const

export const IRON_SESSION_CONFIG = {
  cookieName: 'smooth-siwe',
  password: process.env.IRON_SESSION_PASSWORD ?? '',
  cookieOptions: {
    // secure: true should be used in production (HTTPS) but can't be used in development (HTTP)
    secure: process.env.NODE_ENV === 'production',
  },
}

export const CLAIM_FEEDBACK_TIMESTAMP = 'claimFeedbackTimestamp'
