import { useEffect, useState } from 'react'

export type CmsCategory = {
  id: number
  name: string
  slug: string
  description?: string | null
}

export type CmsTag = {
  id: number
  name: string
  slug: string
}
export type CmsPet = { id: number; name: string; species: 'dog'|'cat'|'other'; breed: string|null; age_label: string|null; gender: string|null; status: 'available'|'pending'|'adopted'; summary: string|null; story: string|null; image_url: string|null; is_featured: boolean }

export type CmsPost = {
  id: number
  category_id: number | null
  author_name: string
  author_role: string
  title: string
  slug: string
  excerpt: string
  content: string
  featured_image_url: string
  read_time_minutes: number
  is_featured: boolean
  status: 'draft' | 'published'
  published_at: string | null
  category: CmsCategory | null
  tags: CmsTag[]
  related_posts?: CmsPost[]
}

export type CmsBlock = {
  id: number
  key: string
  section: string
  title: string
  body: string
  subtitle?: string | null
  image_url?: string | null
  sort_order?: number
  media_url: string | null
  cta_label: string | null
  cta_url: string | null
  is_active: boolean
}

export type PostFilters = {
  page?: number
  per_page?: number
  q?: string
  category?: string
  tag?: string
  featured?: boolean
}

export type CmsList<T> = {
  items: T[]
  currentPage: number
  lastPage: number
  total: number
}

const apiBase = (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api').replace(/\/+$/, '')
const apiRoot = `${apiBase}/cms`

export const fallbackCategories: CmsCategory[] = [
  { id: 1, name: 'Rescue stories', slug: 'rescue-stories' },
  { id: 2, name: 'Field notes', slug: 'field-notes' },
  { id: 3, name: 'People of Good Paws', slug: 'people-of-good-paws' },
  { id: 4, name: 'Ways to help', slug: 'ways-to-help' },
]

export const fallbackTags: CmsTag[] = [
  { id: 1, name: 'Adoption', slug: 'adoption' },
  { id: 2, name: 'Fostering', slug: 'fostering' },
  { id: 3, name: 'Community', slug: 'community' },
  { id: 4, name: 'Animal care', slug: 'animal-care' },
]

export const fallbackPosts: CmsPost[] = [
  {
    id: 1, category_id: 1, author_name: 'Maya Chen', author_role: 'Rescue coordinator',
    title: 'The quiet work of helping a shy dog feel safe again', slug: 'helping-a-shy-dog-feel-safe',
    excerpt: 'For Juniper, the first milestone was not a big one. It was choosing to nap in a sunbeam.',
    content: `When Juniper arrived, the world felt too loud. She watched from the back of her kennel while our team gave her the one thing she needed most: time.\n\nOur care team built a gentle routine around her. Meals arrived at the same hour. Walks began in the quietest part of the yard. Nobody asked her to be brave before she was ready.\n\nA foster family eventually offered a peaceful home and a soft place to land. A few weeks later, Juniper started greeting them at the door. Her story is a reminder that progress can be quiet, and that patient care makes room for trust to grow.`,
    featured_image_url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=1400&q=85',
    read_time_minutes: 4, is_featured: true, status: 'published', published_at: '2026-10-12T09:00:00Z',
    category: fallbackCategories[0], tags: [fallbackTags[0], fallbackTags[3]],
  },
  {
    id: 2, category_id: 2, author_name: 'Jordan Lee', author_role: 'Field volunteer',
    title: 'A Saturday morning at the neighborhood pet pantry', slug: 'saturday-at-the-pet-pantry',
    excerpt: 'Neighbors, volunteers, and a few very enthusiastic dogs made this month’s pantry day special.',
    content: `The pantry opens at ten, but the first volunteers arrive well before that. They sort food by size, set out leashes, and make sure every family can ask for what they need without feeling rushed.\n\nThis month, more than forty households stopped by. Thanks to our community, each left with food, supplies, and a little extra support for the animals they love.`,
    featured_image_url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85',
    read_time_minutes: 3, is_featured: false, status: 'published', published_at: '2026-10-03T09:00:00Z',
    category: fallbackCategories[1], tags: [fallbackTags[2], fallbackTags[3]],
  },
  {
    id: 3, category_id: 3, author_name: 'Maya Chen', author_role: 'Rescue coordinator',
    title: 'Meet Sam: the foster who turned a spare room into a soft landing', slug: 'meet-sam-foster-volunteer',
    excerpt: 'One open door and a little patience helped three kittens begin their next chapter.',
    content: `Sam started fostering with a simple goal: help one animal at a time. The spare room became a safe, quiet space where kittens could rest and learn the rhythms of a home.\n\nFostering can be short-term, flexible, and supported by our team. Sam says the best part is watching a once-cautious animal discover a favorite toy.`,
    featured_image_url: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=1200&q=85',
    read_time_minutes: 3, is_featured: false, status: 'published', published_at: '2026-09-24T09:00:00Z',
    category: fallbackCategories[2], tags: [fallbackTags[1], fallbackTags[2]],
  },
  {
    id: 4, category_id: 4, author_name: 'Avery Brooks', author_role: 'Community care lead',
    title: 'Small ways to make a big difference for animals in transition', slug: 'small-ways-to-help-animals',
    excerpt: 'From a bag of food to an hour of your time, practical support adds up to second chances.',
    content: `There is no single way to help. Some people foster, some drive animals to appointments, and others keep our pantry shelves stocked.\n\nStart with what feels manageable. A shared post can help an animal find a home. A short volunteer shift can give our care team a much-needed hand. Every act of care helps us meet the next need.`,
    featured_image_url: 'https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1200&q=85',
    read_time_minutes: 2, is_featured: false, status: 'published', published_at: '2026-09-15T09:00:00Z',
    category: fallbackCategories[3], tags: [fallbackTags[1], fallbackTags[2]],
  },
  {
    id: 5, category_id: 1, author_name: 'Jordan Lee', author_role: 'Field volunteer',
    title: 'A new chapter for two senior companions', slug: 'new-chapter-for-senior-companions',
    excerpt: 'After a difficult move, Pepper and Olive found the calm, caring home they needed together.',
    content: `Pepper and Olive had spent years side by side. When their family could no longer care for them, our team made a promise to keep them together.\n\nTheir new home has a sunny porch, familiar routines, and people who understand that older animals deserve a little extra time and a lot of love.`,
    featured_image_url: 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=1200&q=85',
    read_time_minutes: 3, is_featured: false, status: 'published', published_at: '2026-09-01T09:00:00Z',
    category: fallbackCategories[0], tags: [fallbackTags[0], fallbackTags[3]],
  },
]

export const fallbackBlocks: CmsBlock[] = [
  { id: 5, key: 'home-hero', section: 'hero', title: 'Every good\nstory needs a\npaw-some turn.', body: 'We give cats and dogs a safe place to land, kind people in their corner, and the chance to find a family of their own.', media_url: null, cta_label: 'Meet your match', cta_url: 'mailto:hello@goodpawsrescue.org?subject=I%27d%20like%20to%20adopt', is_active: true },
  { id: 1, key: 'home-intro', section: 'home', title: 'A safe place to land. A loving place to call home.', body: 'Good Paws Rescue brings animals and caring people together. We provide thoughtful, practical support from the first day of rescue through the day a new family says welcome home.', media_url: null, cta_label: 'Read our stories', cta_url: '/blog', is_active: true },
  { id: 2, key: 'home-impact', section: 'home', title: 'Care that meets each animal where they are.', body: 'A safe bed, patient medical care, a foster family, and a thoughtful match can change everything. Every animal gets the time and support they need to begin again.', media_url: null, cta_label: 'How we help', cta_url: '/about', is_active: true },
  { id: 6, key: 'program-rescue', section: 'programs', title: 'Rescue & recovery', body: 'A safe landing, patient care, and time to feel at home again.', media_url: null, cta_label: null, cta_url: null, is_active: true },
  { id: 7, key: 'program-foster', section: 'programs', title: 'Foster families', body: 'Everyday homes give animals room to relax while they wait.', media_url: null, cta_label: null, cta_url: null, is_active: true },
  { id: 8, key: 'program-adoption', section: 'programs', title: 'Thoughtful adoptions', body: 'We help each animal find a person who feels like their person.', media_url: null, cta_label: null, cta_url: null, is_active: true },
  { id: 3, key: 'about-mission', section: 'about', title: 'A kinder path to a forever home.', body: 'We are a community-powered rescue working to make every transition safer and every adoption more thoughtful. Rescue is only the beginning: care, connection, and belonging are what come next.', media_url: 'https://images.unsplash.com/photo-1548199973-03cce0bbc87b?auto=format&fit=crop&w=1200&q=85', cta_label: 'Explore our stories', cta_url: '/blog', is_active: true },
  { id: 4, key: 'about-care', section: 'about', title: 'The little things are the big things.', body: 'A familiar routine. A check-in from a foster coordinator. A quiet corner to rest. We build our work around the individual needs of every animal in our care.', media_url: null, cta_label: null, cta_url: null, is_active: true },
]

async function request<T>(path: string, options: RequestInit = {}, token?: string): Promise<T> {
  const headers = new Headers(options.headers)
  headers.set('Accept', 'application/json')
  if (options.body && !(options.body instanceof FormData)) headers.set('Content-Type', 'application/json')
  if (token) headers.set('Authorization', `Bearer ${token}`)

  const response = await fetch(`${apiRoot}${path}`, { ...options, headers })
  const payload: unknown = await response.json().catch(() => null)
  if (!response.ok) {
    const body = payload as { message?: string; errors?: Record<string, string[]> } | null
    const firstValidationError = body?.errors ? Object.values(body.errors)[0]?.[0] : undefined
    throw new Error(firstValidationError ?? body?.message ?? `CMS request failed (${response.status}).`)
  }
  return payload as T
}

function unwrap<T>(value: T | { data: T }): T {
  return value !== null && typeof value === 'object' && 'data' in value
    ? (value as { data: T }).data
    : value as T
}

function unwrapList<T>(value: { data?: T[]; meta?: { current_page?: number; last_page?: number; total?: number } } | T[]): CmsList<T> {
  if (Array.isArray(value)) return { items: value, currentPage: 1, lastPage: 1, total: value.length }
  const items = value.data ?? []
  return {
    items,
    currentPage: value.meta?.current_page ?? 1,
    lastPage: value.meta?.last_page ?? 1,
    total: value.meta?.total ?? items.length,
  }
}

export const cmsApi = {
  async login(email: string, password: string) { return request<{token:string; user:{id:number;name:string;email:string}}>('/login', {method:'POST', body:JSON.stringify({email,password})}) },
  async pets(filters: {species?:string;status?:string} = {}): Promise<CmsPet[]> { const q=new URLSearchParams(Object.entries(filters).filter(([,v])=>Boolean(v)) as [string,string][]); return unwrapList(await request<{data?:CmsPet[]}|CmsPet[]>(`/pets${q.size?`?${q}`:''}`)).items },
  async adminPets(token:string): Promise<CmsPet[]> { return unwrapList(await request<{data?:CmsPet[]}|CmsPet[]>('/admin/pets',{},token)).items },
  savePet(pet:Partial<CmsPet>,token:string,id?:number) { return request(`/admin/pets${id?`/${id}`:''}`,{method:id?'PUT':'POST',body:JSON.stringify(pet)},token) },
  deletePet(id:number,token:string) { return request(`/admin/pets/${id}`,{method:'DELETE'},token) },
  async posts(filters: PostFilters = {}): Promise<CmsList<CmsPost>> {
    const query = new URLSearchParams()
    Object.entries(filters).forEach(([key, value]) => {
      if (value !== undefined && value !== '' && value !== false) query.set(key, String(value))
    })
    return unwrapList(await request<{ data?: CmsPost[]; meta?: { current_page?: number; last_page?: number; total?: number } } | CmsPost[]>(`/posts${query.size ? `?${query}` : ''}`))
  },
  async post(slug: string): Promise<CmsPost> {
    return unwrap(await request<CmsPost | { data: CmsPost }>(`/posts/${encodeURIComponent(slug)}`))
  },
  async categories(): Promise<CmsCategory[]> {
    return unwrapList(await request<{ data?: CmsCategory[] } | CmsCategory[]>('/categories')).items
  },
  async tags(): Promise<CmsTag[]> {
    return unwrapList(await request<{ data?: CmsTag[] } | CmsTag[]>('/tags')).items
  },
  async blocks(section?: string): Promise<CmsBlock[]> {
    return unwrapList(await request<{ data?: CmsBlock[] } | CmsBlock[]>(`/blocks${section ? `?section=${encodeURIComponent(section)}` : ''}`)).items
  },
  async adminPosts(token: string): Promise<CmsPost[]> {
    return unwrapList(await request<{ data?: CmsPost[] } | CmsPost[]>('/admin/posts', {}, token)).items
  },
  async adminBlocks(token: string): Promise<CmsBlock[]> {
    return unwrapList(await request<{ data?: CmsBlock[] } | CmsBlock[]>('/admin/blocks', {}, token)).items
  },
  savePost(post: Partial<CmsPost> & { tag_names?: string[] }, token: string, id?: number) {
    return request<CmsPost | { data: CmsPost }>(id ? `/posts/${id}` : '/posts', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(post),
    }, token)
  },
  deletePost(id: number, token: string) {
    return request<void>(`/posts/${id}`, { method: 'DELETE' }, token)
  },
  saveCategory(category: Partial<CmsCategory>, token: string, id?: number) {
    return request<CmsCategory | { data: CmsCategory }>(id ? `/categories/${id}` : '/categories', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(category),
    }, token)
  },
  deleteCategory(id: number, token: string) {
    return request<void>(`/categories/${id}`, { method: 'DELETE' }, token)
  },
  saveBlock(block: Partial<CmsBlock>, token: string, id?: number) {
    return request<CmsBlock | { data: CmsBlock }>(id ? `/blocks/${id}` : '/blocks', {
      method: id ? 'PUT' : 'POST',
      body: JSON.stringify(block),
    }, token)
  },
  deleteBlock(id:number,token:string) { return request<void>(`/blocks/${id}`,{method:'DELETE'},token) },
}

type AsyncState<T> = { data: T; loading: boolean; error: string | null; isFallback: boolean }

export function usePosts(filters: PostFilters = {}) {
  const { page = 1, per_page = 9, q = '', category = '', tag = '', featured = false } = filters
  const requestKey = JSON.stringify([page, per_page, q, category, tag, featured])
  const [state, setState] = useState<AsyncState<CmsList<CmsPost>> & { requestKey: string | null }>({
    data: { items: fallbackPosts, currentPage: 1, lastPage: 1, total: fallbackPosts.length },
    loading: true, error: null, isFallback: false, requestKey: null,
  })

  useEffect(() => {
    let active = true
    cmsApi.posts({ page, per_page, q, category, tag, featured }).then((data) => {
      if (active) setState({ data, loading: false, error: null, isFallback: false, requestKey })
    }).catch((error: unknown) => {
      if (!active) return
      const local = fallbackPosts.filter((post) =>
        (!q || `${post.title} ${post.excerpt}`.toLowerCase().includes(q.toLowerCase()))
        && (!category || post.category?.slug === category)
        && (!tag || post.tags.some((item) => item.slug === tag))
        && (!featured || post.is_featured))
      const start = (page - 1) * per_page
      setState({
        data: { items: local.slice(start, start + per_page), currentPage: page, lastPage: Math.max(1, Math.ceil(local.length / per_page)), total: local.length },
        loading: false,
        error: error instanceof Error ? error.message : 'Unable to load stories.',
        isFallback: true,
        requestKey,
      })
    })
    return () => { active = false }
  }, [page, per_page, q, category, tag, featured, requestKey])

  return { ...state, loading: state.loading || state.requestKey !== requestKey }
}

export function usePostDetail(slug: string) {
  const [state, setState] = useState<AsyncState<CmsPost | null> & { requestKey: string | null }>({ data: null, loading: true, error: null, isFallback: false, requestKey: null })
  useEffect(() => {
    let active = true
    cmsApi.post(slug).then((data) => {
      if (active) setState({ data, loading: false, error: null, isFallback: false, requestKey: slug })
    }).catch((error: unknown) => {
      if (!active) return
      const fallback = fallbackPosts.find((post) => post.slug === slug) ?? null
      setState({
        data: fallback,
        loading: false,
        error: fallback ? (error instanceof Error ? error.message : 'Showing sample story.') : 'We could not find this story.',
        isFallback: Boolean(fallback),
        requestKey: slug,
      })
    })
    return () => { active = false }
  }, [slug])
  return { ...state, loading: state.loading || state.requestKey !== slug }
}

export function useCmsBlocks(section?: string) {
  const [state, setState] = useState<AsyncState<CmsBlock[]>>({ data: [], loading: true, error: null, isFallback: false })
  useEffect(() => {
    let active = true
    cmsApi.blocks(section).then((data) => {
      if (active) setState({ data, loading: false, error: null, isFallback: false })
    }).catch((error: unknown) => {
      if (!active) return
      setState({
        data: fallbackBlocks.filter((block) => !section || block.section === section),
        loading: false,
        error: error instanceof Error ? error.message : 'Unable to load page content.',
        isFallback: true,
      })
    })
    return () => { active = false }
  }, [section])
  return state
}
