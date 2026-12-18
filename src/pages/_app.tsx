import '@/styles/globals.css'
import dynamic from 'next/dynamic'
import { Inter, Urbanist } from 'next/font/google'
import { useIsMounted } from '@/hooks/useIsMounted'
import { MainLayout } from '@/components/layout/MainLayout'
import { Seo } from '@/components/layout/Seo'
import { ReactQueryProvider } from '@/providers/ReactQuery'
import { NextThemeProvider } from '@/providers/ThemeProvider'
import type { AppProps } from 'next/app'

// The wallet stack is browser-only (it renders nothing on the server), so keep
// it out of the server bundle: its optional dependencies cannot be bundled for
// the Workers runtime.
const ConnectWallet = dynamic(
  () => import('@/providers/ConnectWallet').then((mod) => mod.ConnectWallet),
  { ssr: false }
)

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
})

const urbanist = Urbanist({
  subsets: ['latin'],
  variable: '--font-urbanist',
})

export default function App({ Component, pageProps }: AppProps) {
  const isMounted = useIsMounted()
  return (
    <>
      <Seo />
      <ConnectWallet>
        <ReactQueryProvider>
          {isMounted && (
            <NextThemeProvider>
              <MainLayout
                className={`${inter.variable} ${urbanist.variable} font-inter`}>
                <Component {...pageProps} />
              </MainLayout>
            </NextThemeProvider>
          )}
        </ReactQueryProvider>
      </ConnectWallet>
    </>
  )
}
