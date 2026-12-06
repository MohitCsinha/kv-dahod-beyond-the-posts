export type PhotoCategory =
  | "Campus Life"
  | "Cultural"
  | "Sports"
  | "Academics"
  | "Assemblies"
  | "Farewell"

export interface ArchiveAlbum {
  id: string
  slug: string
  title: string
  event: string
  date: string
  year: string
  description: string
  coverUrl: string
  featured?: boolean
  popular?: boolean
  approved: boolean
}

export interface ArchivePhoto {
  id: string
  frameNumber: string
  title: string
  caption: string
  imageUrl: string
  aspectRatio: "portrait" | "landscape" | "square"
  category: PhotoCategory
  albumSlug: string
  albumTitle: string
  event: string
  date: string
  photographer: string
  camera?: string
  featured?: boolean
  approved: boolean
  downloadPermitted: boolean
}

export const CATEGORIES: PhotoCategory[] = [
  "Campus Life",
  "Cultural",
  "Sports",
  "Academics",
  "Assemblies",
  "Farewell",
]

export const ARCHIVE_ALBUMS: ArchiveAlbum[] = [
  {
    id: "alb-01",
    slug: "annual-day-2026",
    title: "Annual Day: Echoes of Horizon",
    event: "Annual Cultural Day",
    date: "November 18, 2026",
    year: "2026",
    description:
      "Behind-the-curtain rehearsals, stage lighting tests, and unscripted applause from the 2026 Annual Day celebration at KV Dahod.",
    coverUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=85",
    featured: true,
    popular: true,
    approved: true,
  },
  {
    id: "alb-02",
    slug: "kvs-regional-sports-2026",
    title: "KVS Regional Sports Meet",
    event: "Regional Athletics & Track",
    date: "October 09, 2026",
    year: "2026",
    description:
      "Dawn warmups on the Dahod ground, relay handoffs, and quiet moments of determination before the starting pistol.",
    coverUrl:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=85",
    featured: true,
    popular: true,
    approved: true,
  },
  {
    id: "alb-03",
    slug: "morning-assembly-monsoon",
    title: "Monsoon Morning Assemblies",
    event: "Morning Assembly",
    date: "August 14, 2026",
    year: "2026",
    description:
      "Mist over the courtyard, crisp uniforms, and the quiet rhythm of August mornings before first period.",
    coverUrl:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=85",
    featured: true,
    popular: false,
    approved: true,
  },
  {
    id: "alb-04",
    slug: "science-exhibition-2026",
    title: "National Science Exhibition",
    event: "Science & Innovation Fair",
    date: "September 22, 2026",
    year: "2026",
    description:
      "Working prototypes, late-afternoon lab adjustments, and students explaining ideas to visiting judges.",
    coverUrl:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85",
    featured: false,
    popular: true,
    approved: true,
  },
  {
    id: "alb-05",
    slug: "class-xii-farewell-2026",
    title: "Class XII Farewell: Last Bell",
    event: "Senior Farewell",
    date: "February 27, 2026",
    year: "2026",
    description:
      "Handwritten notes on blazers, golden-hour portraits in the corridor, and the final walk past the Banyan tree.",
    coverUrl:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85",
    featured: false,
    popular: true,
    approved: true,
  },
  {
    id: "alb-06",
    slug: "library-quiet-hours",
    title: "Quiet Hours in the Library",
    event: "Campus Life",
    date: "July 11, 2026",
    year: "2026",
    description:
      "Afternoon light across wooden reading tables, stacks of reference books, and exam-week focus.",
    coverUrl:
      "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=85",
    featured: false,
    popular: false,
    approved: true,
  },
]

export const ARCHIVE_PHOTOS: ArchivePhoto[] = [
  {
    id: "ph-001",
    frameNumber: "KVD-2026-014",
    title: "Backstage Light Check",
    caption:
      "Thirty minutes before the auditorium doors opened, stage crew tested the amber wash while classical dancers practiced their opening mudras.",
    imageUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1400&q=85",
    aspectRatio: "landscape",
    category: "Cultural",
    albumSlug: "annual-day-2026",
    albumTitle: "Annual Day: Echoes of Horizon",
    event: "Annual Cultural Day",
    date: "November 18, 2026",
    photographer: "Aarav Mehta (Class XI)",
    camera: "Fujifilm X-T5 · 35mm f/1.4",
    featured: true,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-002",
    frameNumber: "KVD-2026-021",
    title: "Before the Starting Pistol",
    caption:
      "Morning mist lifting off the 400m track as the KV Dahod relay anchor taped her spikes before the regional finals.",
    imageUrl:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "portrait",
    category: "Sports",
    albumSlug: "kvs-regional-sports-2026",
    albumTitle: "KVS Regional Sports Meet",
    event: "Regional Athletics & Track",
    date: "October 09, 2026",
    photographer: "Rohan Verma (Alumni)",
    camera: "Sony A7 IV · 85mm f/1.8",
    featured: true,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-003",
    frameNumber: "KVD-2026-033",
    title: "Courtyard After the Rain",
    caption:
      "Students gathering under the covered walkway after an unexpected August downpour delayed the morning assembly by ten minutes.",
    imageUrl:
      "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "landscape",
    category: "Assemblies",
    albumSlug: "morning-assembly-monsoon",
    albumTitle: "Monsoon Morning Assemblies",
    event: "Morning Assembly",
    date: "August 14, 2026",
    photographer: "Priya Nair (Faculty)",
    camera: "Canon EOS R6 · 50mm f/1.8",
    featured: true,
    approved: true,
    downloadPermitted: false,
  },
  {
    id: "ph-004",
    frameNumber: "KVD-2026-048",
    title: "Solar Microgrid Prototype",
    caption:
      "Final calibration on the solar tracking rig minutes before the regional science panel arrived at Stall 12.",
    imageUrl:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "square",
    category: "Academics",
    albumSlug: "science-exhibition-2026",
    albumTitle: "National Science Exhibition",
    event: "Science & Innovation Fair",
    date: "September 22, 2026",
    photographer: "Devansh Patel (Class XII)",
    camera: "Nikon Z6 II · 24-70mm f/2.8",
    featured: true,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-005",
    frameNumber: "KVD-2026-052",
    title: "Golden Hour in Block B",
    caption:
      "The graduating batch lingering in the upper corridor after the formal farewell ceremony concluded.",
    imageUrl:
      "https://images.unsplash.com/photo-1523580494863-6f3031224c94?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "portrait",
    category: "Farewell",
    albumSlug: "class-xii-farewell-2026",
    albumTitle: "Class XII Farewell: Last Bell",
    event: "Senior Farewell",
    date: "February 27, 2026",
    photographer: "Aarav Mehta (Class XI)",
    camera: "Fujifilm X-T5 · 56mm f/1.2",
    featured: true,
    approved: true,
    downloadPermitted: false,
  },
  {
    id: "ph-006",
    frameNumber: "KVD-2026-067",
    title: "Afternoon Reading Room",
    caption:
      "Sunlight filtering through the high windows of the KV Dahod library during pre-board preparation week.",
    imageUrl:
      "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "landscape",
    category: "Campus Life",
    albumSlug: "library-quiet-hours",
    albumTitle: "Quiet Hours in the Library",
    event: "Campus Life",
    date: "July 11, 2026",
    photographer: "Priya Nair (Faculty)",
    camera: "Canon EOS R6 · 35mm f/1.8",
    featured: false,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-007",
    frameNumber: "KVD-2026-074",
    title: "Choir Warmup in the Wings",
    caption:
      "Unposted frame from the side wings as the school choir ran through their harmony one last time.",
    imageUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "portrait",
    category: "Cultural",
    albumSlug: "annual-day-2026",
    albumTitle: "Annual Day: Echoes of Horizon",
    event: "Annual Cultural Day",
    date: "November 18, 2026",
    photographer: "Aarav Mehta (Class XI)",
    camera: "Fujifilm X-T5 · 35mm f/1.4",
    featured: false,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-008",
    frameNumber: "KVD-2026-081",
    title: "Long Jump Pit, Round Three",
    caption:
      "Dust suspended in the late afternoon sun during the under-17 boys long jump final.",
    imageUrl:
      "https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "landscape",
    category: "Sports",
    albumSlug: "kvs-regional-sports-2026",
    albumTitle: "KVS Regional Sports Meet",
    event: "Regional Athletics & Track",
    date: "October 09, 2026",
    photographer: "Rohan Verma (Alumni)",
    camera: "Sony A7 IV · 70-200mm f/2.8",
    featured: false,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-009",
    frameNumber: "KVD-2026-089",
    title: "Chemistry Titration Bench",
    caption:
      "Quiet concentration during the practical demonstration at the annual science fair.",
    imageUrl:
      "https://images.unsplash.com/photo-1581093588401-fbb62a02f120?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "square",
    category: "Academics",
    albumSlug: "science-exhibition-2026",
    albumTitle: "National Science Exhibition",
    event: "Science & Innovation Fair",
    date: "September 22, 2026",
    photographer: "Devansh Patel (Class XII)",
    camera: "Nikon Z6 II · 50mm f/1.8",
    featured: false,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-010",
    frameNumber: "KVD-2026-095",
    title: "The Banyan Courtyard at Dusk",
    caption:
      "After the buses left, the campus settled into a quiet amber glow.",
    imageUrl:
      "https://images.unsplash.com/photo-1541339907198-e08756dedf3f?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "landscape",
    category: "Campus Life",
    albumSlug: "library-quiet-hours",
    albumTitle: "Quiet Hours in the Library",
    event: "Campus Life",
    date: "July 11, 2026",
    photographer: "Priya Nair (Faculty)",
    camera: "Canon EOS R6 · 24mm f/1.4",
    featured: false,
    approved: true,
    downloadPermitted: true,
  },
  {
    id: "ph-011",
    frameNumber: "KVD-2026-102",
    title: "Unapproved Draft Frame",
    caption: "Pending editorial & privacy review — must never appear publicly.",
    imageUrl:
      "https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1200&q=85",
    aspectRatio: "landscape",
    category: "Campus Life",
    albumSlug: "library-quiet-hours",
    albumTitle: "Quiet Hours in the Library",
    event: "Campus Life",
    date: "July 11, 2026",
    photographer: "Archive Team",
    featured: false,
    approved: false,
    downloadPermitted: false,
  },
]

export function getApprovedPhotos(): ArchivePhoto[] {
  return ARCHIVE_PHOTOS.filter((photo) => photo.approved)
}

export function getFeaturedPhotos(): ArchivePhoto[] {
  return getApprovedPhotos().filter((photo) => photo.featured)
}

export function getApprovedAlbums(): ArchiveAlbum[] {
  return ARCHIVE_ALBUMS.filter((album) => album.approved)
}

export function getAlbumPhotoCount(albumSlug: string): number {
  return getApprovedPhotos().filter((p) => p.albumSlug === albumSlug).length
}

export function getUniqueEvents(): string[] {
  const events = new Set(getApprovedPhotos().map((p) => p.event))
  return Array.from(events)
}
