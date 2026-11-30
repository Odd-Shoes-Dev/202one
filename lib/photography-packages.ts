export const photographyPackages = [
  {
    id: 'introduction',
    title: 'Introduction & Giveaway Packages',
    packages: [
      {
        name: 'Basic',
        price: 2000000,
        summary: 'Photography and videography with a 200-picture album and a highlight video.',
        coverage: ['1 Photographer', '1 Videographer'],
        deliverables: ['Video on a flash disk', 'Photo album of 200 pictures', 'All soft copies', 'Highlight video'],
      },
      {
        name: 'Standard',
        price: 3000000,
        summary: 'A larger crew, drone coverage, and copies of the video and photo album.',
        coverage: ['2 Photographers', '2 Videographers', 'Drone coverage'],
        deliverables: ['2 Flash disks', '2 Photo albums', 'All soft copies', 'Highlight video', '4 A3 photo boards', '1 Photo frame'],
      },
      {
        name: 'Gold',
        price: 4000000,
        summary: 'A drone pilot, two screens, and a photobook alongside the photo album.',
        coverage: ['2 Photographers', '2 Videographers', 'Drone pilot', '2 Screens'],
        deliverables: ['Photobook and photo album', 'All soft copies', 'Highlight videos', '3 A3 photo boards', '4 Photo frames'],
      },
    ],
  },
  {
    id: 'weddings',
    title: 'Wedding Packages',
    packages: [
      {
        name: 'Basic',
        price: 3000000,
        summary: 'Photography and videography with a 200-picture album, a highlight video, and photo boards.',
        coverage: ['1 Photographer', '1 Videographer'],
        deliverables: ['Video on a flash disk', 'Photo album of 200 pictures', 'All soft copies', 'Highlight video', '3 Photo boards'],
      },
      {
        name: 'Standard',
        price: 4000000,
        summary: 'A larger crew with drone coverage, a 300-picture album, and two highlight videos.',
        coverage: ['2 Photographers', '2 Videographers', 'Drone coverage'],
        deliverables: ['2 Flash disks', 'Photo album of 300 pictures', 'All soft copies', '2 Highlight videos', '2 A3 photo boards', '1 Photo frame'],
      },
      {
        name: 'Platinum',
        price: 6000000,
        summary: 'Directed wedding coverage with a pre-wedding shoot and on-set photo and video deliveries.',
        coverage: ['2 Photographers', '1 Director', '2 Videographers', 'Drone coverage', '2 Screens', 'Pre-wedding shoot'],
        deliverables: ['2 Flash disks', 'Photobook', 'Photo album of 200 pictures', '10 On-set photo deliveries', '2 On-set video deliveries', '3 Photo boards', '3 Photo frames'],
      },
    ],
  },
] as const
