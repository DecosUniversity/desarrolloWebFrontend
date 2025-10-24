import React from 'react'
import Hero from '../components/Hero'
import Trips from './Trips'

export default function Home(){
  return (
    <div>
      <Hero />
      <div className="mt-8">
        <Trips />
      </div>
    </div>
  )
}
