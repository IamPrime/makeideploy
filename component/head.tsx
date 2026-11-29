import React from 'react'

const Head = () => {
  return (
    <>
      <meta charSet="utf-8" />
      {/* The title and description (and their og/twitter/itemprop copies)
          are set per language in pages/index.tsx. */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta property="og:url" content="https://makeideploy.today" />
      <meta property="og:site_name" content="E Good Make I Deploy Today?" />
      <meta property="og:type" content="website" />
    </>
  )
}

export default Head
