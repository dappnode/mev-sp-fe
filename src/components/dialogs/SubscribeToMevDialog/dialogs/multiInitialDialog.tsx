import { DialogProps } from '../types'
import { useQuery } from '@tanstack/react-query'
import toast, { Toaster } from 'react-hot-toast'
import CopyToClipboard from 'react-copy-to-clipboard'
import { FaCopy } from 'react-icons/fa'
import { useEffect, useState } from 'react'
import { StepProgressBar } from '@/components/common/StepProgressBar'
import { Button } from '@/components/common/Button'
import { fetchMultiValidatorRegisteredRelays } from '@/client/api/queryFunctions'
import { shortenEthAddress } from '@/utils/web3'
import { isGlamsterdamActive, SMOOTHING_POOL_ADDRESS } from '@/utils/config'
import { canSubscribe, checkFeeRecipient } from '@/utils/feeRecipientCheck'

interface MultiInitialDialogProps extends DialogProps {
  validatorKeys: `0x${string}`[]
}

interface ValidatorListProps {
  validatorKeys: string[]
  handleClose: () => void
}

function NotRegisteredValidators({
  validatorKeys,
  handleClose,
}: ValidatorListProps): JSX.Element {
  return (
    <div className="mb-20 mt-6 rounded-lg bg-orange-200 p-4 dark:border-4 dark:border-orange-700 dark:bg-DAppDarkSurface-300">
      <p>The following validator(s) are not subscribed to any MEV relays:</p>
      <div className="mt-2 h-32 overflow-y-auto">
        <ul>
          {validatorKeys.map((key) => (
            <li
              key={key}
              className="font-bold text-gray-500 dark:text-DAppDarkText">
              {shortenEthAddress(key)}
            </li>
          ))}
        </ul>
      </div>
      <Button className="mt-4" onPress={handleClose}>
        Go Back
      </Button>
    </div>
  )
}

function NotCorrectlyRegisteredValidators({
  validatorKeys,
  handleClose,
}: ValidatorListProps): JSX.Element {
  return (
    <div className="mb-20 mt-6 rounded-lg bg-orange-200 p-4 dark:border-4 dark:border-red-700 dark:bg-DAppDarkSurface-300">
      <p>
        For the following validator(s), the fee recipient is not correctly set
        to Smooth:
      </p>
      <div className="mt-2 h-32 overflow-y-auto">
        <ul>
          {validatorKeys.map((key) => (
            <li
              key={key}
              className="font-bold text-gray-500 dark:text-DAppDarkText">
              {shortenEthAddress(key)}
            </li>
          ))}
        </ul>
      </div>
      <Button className="mt-4" onPress={handleClose}>
        Go Back
      </Button>
    </div>
  )
}

function UnverifiedValidators({
  validatorKeys,
  handleChangeDialogState,
}: {
  validatorKeys: string[]
  // eslint-disable-next-line @typescript-eslint/ban-types
  handleChangeDialogState: Function
}): JSX.Element {
  return (
    <div className="mb-20 mt-6 rounded-lg bg-orange-200 p-4 dark:border-4 dark:border-orange-700 dark:bg-DAppDarkSurface-300">
      <p>
        Since Glamsterdam, MEV relays are no longer needed. The following
        validator(s) have no relay registrations, so Smooth could not verify
        their fee recipient from relay data:
      </p>
      <div className="mt-2 h-32 overflow-y-auto">
        <ul>
          {validatorKeys.map((key) => (
            <li
              key={key}
              className="font-bold text-gray-500 dark:text-DAppDarkText">
              {shortenEthAddress(key)}
            </li>
          ))}
        </ul>
      </div>
      <p className="mt-2">
        Their fee recipient must be{' '}
        <CopyToClipboard
          text={SMOOTHING_POOL_ADDRESS}
          onCopy={() => toast('Address copied to clipboard', { icon: '✂️' })}>
          <span className="inline-flex cursor-pointer items-center">
            <span className="font-semibold">
              {shortenEthAddress(SMOOTHING_POOL_ADDRESS, 10, 10)}
            </span>
            <FaCopy className="ml-1 size-4" />
          </span>
        </CopyToClipboard>{' '}
        or their first block proposal will get them <strong>BANNED</strong>{' '}
        from Smooth.
      </p>
      <Button
        className="mt-4"
        onPress={() => handleChangeDialogState('confirm')}>
        Subscribe to Smooth!
      </Button>
    </div>
  )
}

function AllValidatorsRegistered({
  handleChangeDialogState,
}: {
  // eslint-disable-next-line @typescript-eslint/ban-types
  handleChangeDialogState: Function
}): JSX.Element {
  return (
    <div className="mb-20 mt-6 rounded-lg bg-orange-200 p-4 dark:border-4 dark:border-green-700 dark:bg-DAppDarkSurface-300">
      <p>
        Great! All your validators are registered to MEV relays and their fee
        recipient is set to Smooth!
      </p>
      <Button
        className="mt-4"
        onPress={() => handleChangeDialogState('confirm')}>
        Subscribe to Smooth!
      </Button>
    </div>
  )
}

function Loading(): JSX.Element {
  return (
    <div className="mb-20 flex flex-col items-center justify-center">
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}
      </style>
      <div
        style={{
          border: '5px solid #f3f3f3', // Light grey
          borderTop: '5px solid #3498db', // Blue
          borderRadius: '50%',
          width: '40px',
          height: '40px',
          animation: 'spin 2s linear infinite',
        }}
      />

      <p className="mt-2 rounded-lg bg-gray-200 p-4 text-center dark:bg-DAppDarkSurface-300">
        Please wait while we check all your selected validator&#39;s fee
        recipients. This may take up to a few minutes. Do not close this window
        or navigate away.
      </p>
    </div>
  )
}

interface ErrorProps {
  handleClose: () => void
}

function Error({ handleClose }: ErrorProps): JSX.Element {
  return (
    <div className="mb-20 mt-6 rounded-lg bg-red-200 p-4">
      <p>
        Error! Something went wrong while checking your validators Fee
        Recipient. Please try again later.
      </p>

      <Button className="mt-4" onPress={handleClose}>
        Go Back
      </Button>
    </div>
  )
}

export function MultiInitialDialog({
  steps,
  handleChangeDialogState,
  handleClose,
  validatorKeys,
}: MultiInitialDialogProps) {
  const registeredRelaysQuery = useQuery({
    queryKey: ['multiregistered-relays', validatorKeys],
    queryFn: () => fetchMultiValidatorRegisteredRelays(validatorKeys),
    enabled: validatorKeys.length > 0, // Only run the query if validatorKeys are provided
  })

  const [notRegisteredValidatorKeys, setNotRegisteredValidatorKeys] = useState<
    string[]
  >([])
  const [
    notCorrectlyRegisteredValidatorKeys,
    setNotCorrectlyRegisteredValidatorKeys,
  ] = useState<string[]>([])
  const [unverifiedValidatorKeys, setUnverifiedValidatorKeys] = useState<
    string[]
  >([])

  useEffect(() => {
    if (registeredRelaysQuery.isSuccess && registeredRelaysQuery.data) {
      const notRegisteredKeys: string[] = []
      const notCorrectlyRegisteredKeys: string[] = []
      const unverifiedKeys: string[] = []
      const glamsterdamActive = isGlamsterdamActive()
      registeredRelaysQuery.data.forEach((validatorData, index) => {
        const check = checkFeeRecipient(validatorData, glamsterdamActive)

        if (check === 'notRegistered') {
          notRegisteredKeys.push(validatorKeys[index])
        } else if (!canSubscribe(check)) {
          notCorrectlyRegisteredKeys.push(validatorKeys[index])
        } else if (check === 'unverified') {
          unverifiedKeys.push(validatorKeys[index])
        }
      })

      setNotRegisteredValidatorKeys(notRegisteredKeys)
      setNotCorrectlyRegisteredValidatorKeys(notCorrectlyRegisteredKeys)
      setUnverifiedValidatorKeys(unverifiedKeys)
    }
  }, [
    registeredRelaysQuery.isSuccess,
    registeredRelaysQuery.data,
    validatorKeys,
  ])

  let content
  if (registeredRelaysQuery.isLoading || registeredRelaysQuery.isFetching) {
    content = <Loading />
  } else if (registeredRelaysQuery.isError) {
    content = <Error handleClose={handleClose} />
  } else if (registeredRelaysQuery.isSuccess) {
    if (notRegisteredValidatorKeys.length > 0) {
      content = (
        <NotRegisteredValidators
          handleClose={handleClose}
          validatorKeys={notRegisteredValidatorKeys}
        />
      )
    } else if (notCorrectlyRegisteredValidatorKeys.length > 0) {
      content = (
        <NotCorrectlyRegisteredValidators
          handleClose={handleClose}
          validatorKeys={notCorrectlyRegisteredValidatorKeys}
        />
      )
    } else if (unverifiedValidatorKeys.length > 0) {
      content = (
        <UnverifiedValidators
          handleChangeDialogState={handleChangeDialogState}
          validatorKeys={unverifiedValidatorKeys}
        />
      )
    } else {
      content = (
        <AllValidatorsRegistered
          handleChangeDialogState={handleChangeDialogState}
        />
      )
    }
  }

  return (
    <>
      <Toaster />
      <div className="-mt-2 text-DAppDeep dark:text-DAppDarkText">
        <h3 className="mb-6 text-left text-2xl font-bold">
          Fee Recipient Check
        </h3>
        <StepProgressBar currentStep={0} steps={steps} />
      </div>
      <ul className="sm:px-6">{content}</ul>
    </>
  )
}
