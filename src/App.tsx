import React from 'react'
import { AirDrawApp } from './components/airdraw/AirDrawApp'
import { ThemeProvider } from './components/theme-provider'


function App() {
  return (
    <ThemeProvider defaultTheme="dark" storageKey="airdraw-theme">
      <AirDrawApp />
      <h1 className='bg-black'>running</h1>
    </ThemeProvider>
  )
}

export default App