import React from 'react';

export default function JsonLd() {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://gaetan-ekoro.onrender.com';

  const schemaData = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Person',
        '@id': `${siteUrl}/#person`,
        name: 'Gaëtan Ekoro',
        jobTitle: 'Software & Data Engineer',
        description:
          'Ingénieur logiciel et données spécialisé en Python, FastAPI, Django, IoT et systèmes embarqués.',
        url: siteUrl,
        sameAs: ['https://github.com/Gaetan5', 'https://linkedin.com/in/gaetan-ekoro'],
        knowsAbout: [
          'Python',
          'FastAPI',
          'Django',
          'Data Engineering',
          'IoT',
          'Embedded Systems',
          'TypeScript',
          'Next.js',
          'PostgreSQL',
        ],
      },
      {
        '@type': 'WebSite',
        '@id': `${siteUrl}/#website`,
        url: siteUrl,
        name: 'Gaëtan Ekoro Portfolio',
        publisher: {
          '@id': `${siteUrl}/#person`,
        },
        inLanguage: ['fr-FR', 'en-US'],
      },
    ],
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schemaData) }}
    />
  );
}
