// A validator's MEV relay registrations, as the oracle reports them. A list is
// null when no relay has a registration of that kind
interface RelayRegistrations {
  correctFeeRelayers?: unknown[] | null
  wrongFeeRelayers?: unknown[] | null
}

// What the relay registrations say about a validator's fee recipient:
//   - correct: every relay shows Smooth's address
//   - someWrong: some relays show Smooth's address, others another one
//   - wrong: every relay shows another address
//   - notRegistered: no relay has a registration, before Glamsterdam
//   - unverified: no relay has a registration, after Glamsterdam. The
//     validator needs no relay then, but its fee recipient can't be checked
export type FeeRecipientCheck =
  | 'correct'
  | 'someWrong'
  | 'wrong'
  | 'notRegistered'
  | 'unverified'

export const checkFeeRecipient = (
  relays: RelayRegistrations,
  glamsterdamActive: boolean
): FeeRecipientCheck => {
  const hasCorrect = !!relays.correctFeeRelayers?.length
  const hasWrong = !!relays.wrongFeeRelayers?.length
  if (hasCorrect) return hasWrong ? 'someWrong' : 'correct'
  if (hasWrong) return 'wrong'
  return glamsterdamActive ? 'unverified' : 'notRegistered'
}

// A validator can subscribe unless relays show a wrong fee recipient, or it
// has no relay before Glamsterdam, when relays were the only way to get MEV
export const canSubscribe = (check: FeeRecipientCheck) =>
  check !== 'wrong' && check !== 'notRegistered'
