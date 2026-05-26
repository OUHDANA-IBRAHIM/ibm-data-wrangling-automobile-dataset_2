export const defaultSEO = {
  title: 'Marrakech Montgolfière | Premium Hot Air Balloon Experiences',
  description: 'Experience the magic of Marrakech from the sky. Premium hot air balloon flights over the Red City, Atlas Mountains, and desert landscapes.',
  keywords: 'hot air balloon Marrakech, balloon ride Morocco, Marrakech montgolfière, luxury Marrakech activities, balloon flight Marrakech',
  ogImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=80',
  ogType: 'website',
  twitterCard: 'summary_large_image',
}

export const generateMetaTags = (seo) => {
  const meta = { ...defaultSEO, ...seo }
  return {
    title: meta.title,
    meta: [
      { name: 'description', content: meta.description },
      { name: 'keywords', content: meta.keywords },
      { property: 'og:title', content: meta.title },
      { property: 'og:description', content: meta.description },
      { property: 'og:image', content: meta.ogImage },
      { property: 'og:type', content: meta.ogType },
      { name: 'twitter:card', content: meta.twitterCard },
      { name: 'twitter:title', content: meta.title },
      { name: 'twitter:description', content: meta.description },
      { name: 'twitter:image', content: meta.ogImage },
    ],
  }
}
