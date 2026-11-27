import { useEffect, useMemo, useState } from 'react'
import {
  cmsApi,
  fallbackCategories,
  type CmsBlock,
  type CmsCategory,
  type CmsPost,
  type CmsPet,
  type CmsTag,
  type PostFilters,
  useCmsBlocks,
  usePostDetail,
  usePosts,
} from '../services/cmsApi'

type Navigate = (path: string) => void

function formatDate(value: string | null) {
  if (!value) return 'Coming soon'
  return new Intl.DateTimeFormat('en', { month: 'long', day: 'numeric', year: 'numeric' }).format(new Date(value))
}

function isScheduled(post: CmsPost) {
  return post.status === 'published' && Boolean(post.published_at) && new Date(post.published_at as string).getTime() > Date.now()
}

function toLocalDateTimeInput(value: string | null | undefined) {
  if (!value) return ''
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return ''
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
  return localDate.toISOString().slice(0, 16)
}

function StoryCard({ post, navigate, featured = false }: { post: CmsPost; navigate: Navigate; featured?: boolean }) {
  return (
    <article className={featured ? 'editorial-card editorial-card-featured' : 'editorial-card'}>
      <a className="editorial-image-link" href={`/blog/${post.slug}`} onClick={(event) => { event.preventDefault(); navigate(`/blog/${post.slug}`) }}>
        <img src={post.featured_image_url} alt="" loading="lazy" />
      </a>
      <div className="editorial-card-copy">
        <div className="editorial-card-meta">
          <span className="category-badge">{post.category?.name ?? 'Rescue story'}</span>
          <span>{post.read_time_minutes} min read</span>
        </div>
        <h3><a href={`/blog/${post.slug}`} onClick={(event) => { event.preventDefault(); navigate(`/blog/${post.slug}`) }}>{post.title}</a></h3>
        <p>{post.excerpt}</p>
        <div className="byline">
          <span className="byline-avatar" aria-hidden="true">{post.author_name.slice(0, 1)}</span>
          <span><strong>{post.author_name}</strong><small>{post.author_role} · {formatDate(post.published_at)}</small></span>
        </div>
      </div>
    </article>
  )
}

function SourceNotice({ error, isFallback }: { error: string | null; isFallback: boolean }) {
  if (!isFallback) return null
  return <p className="cms-source-notice" role="status">Showing sample content while the CMS API is unavailable. {error}</p>
}

function inlineMarkdown(value: string) {
  return value.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={index}>{part.slice(2, -2)}</strong>
    if (part.startsWith('*') && part.endsWith('*')) return <em key={index}>{part.slice(1, -1)}</em>
    return part
  })
}

function MarkdownBody({ content, preview = false }: { content: string; preview?: boolean }) {
  const chunks = content.split(/\n{2,}/).filter(Boolean)
  return <div className={preview ? 'markdown-preview' : 'article-content'}>
    {chunks.map((chunk, index) => {
      const lines = chunk.split('\n')
      if (/^#{1,3}\s/.test(lines[0])) {
        const heading = lines[0].replace(/^#{1,3}\s/, '')
        return <h2 key={index}>{inlineMarkdown(heading)}</h2>
      }
      if (lines.every((line) => /^[-*]\s/.test(line))) {
        return <ul key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}>{inlineMarkdown(line.replace(/^[-*]\s/, ''))}</li>)}</ul>
      }
      if (chunk.startsWith('> ')) return <blockquote key={index}>{inlineMarkdown(chunk.replace(/^>\s?/, ''))}</blockquote>
      return <p key={index}>{lines.map((line, lineIndex) => <span key={lineIndex}>{lineIndex > 0 && <br />}{inlineMarkdown(line)}</span>)}</p>
    })}
  </div>
}

export function HomeEditorial({ navigate }: { navigate: Navigate }) {
  const { data, loading, isFallback, error } = usePosts({ per_page: 4 })
  const { data: blocks } = useCmsBlocks('home')
  const { data: impact } = useCmsBlocks('impact_stats')
  const featured = data.items.find((post) => post.is_featured) ?? data.items[0]
  const latest = data.items.filter((post) => post.id !== featured?.id).slice(0, 3)

  return (
    <>
      <section className="cms-home-section">
        <div className="section-wrap cms-home-inner">
          <div className="cms-section-heading">
            <div><span className="eyebrow">FROM THE GOOD PAWS JOURNAL</span><h2>Every rescue has<br /><em>a story worth sharing.</em></h2></div>
            <a className="text-link" href="/blog" onClick={(event) => { event.preventDefault(); navigate('/blog') }}>All stories <span aria-hidden="true">→</span></a>
          </div>
          <SourceNotice error={error} isFallback={isFallback} />
          {loading && <div className="editorial-grid"><div className="editorial-skeleton" /><div className="editorial-skeleton" /></div>}
          {!loading && featured && (
            <div className="home-editorial-grid">
              <StoryCard post={featured} navigate={navigate} featured />
              <div className="home-latest">
                <span className="section-label">THE LATEST</span>
                {latest.map((post) => <StoryCard key={post.id} post={post} navigate={navigate} />)}
              </div>
            </div>
          )}
        </div>
      </section>
      <section className="cms-impact-strip">
        <div className="section-wrap cms-block-grid">
          {blocks.map((block) => <CmsBlockCard key={block.key} block={block} navigate={navigate} />)}
        </div>
        {impact.length > 0 && <div className="section-wrap cms-block-grid">{impact.map(block=><article className="cms-block-card" key={block.key}><span className="eyebrow">{block.subtitle ?? 'OUR IMPACT'}</span><h2>{block.title}</h2><p>{block.body}</p></article>)}</div>}
      </section>
    </>
  )
}

export function HomePrograms() {
  const { data: programs, loading, error, isFallback } = useCmsBlocks('programs')
  return (
    <section className="care-section">
      <div className="section-wrap">
        <div className="care-heading">
          <div><div className="section-label light-label"><span>02</span> HOW WE HELP</div><h2>Care first.<br /><em>Always.</em></h2></div>
          <p>Every animal has their own story. We meet them where they are and take the next step at their pace.</p>
        </div>
        <SourceNotice error={error} isFallback={isFallback} />
        {loading ? <div className="editorial-grid"><div className="editorial-skeleton" /><div className="editorial-skeleton" /><div className="editorial-skeleton" /></div> : (
          <div className="care-grid">
            {programs.map((program, index) => <article className="care-card" key={program.key}>
              <div className="care-card-top"><span className="care-number">{String(index + 1).padStart(2, '0')}</span><span className="program-mark" aria-hidden="true">{['♥', '⌂', '✦'][index % 3]}</span></div>
              <h3>{program.title}</h3><p>{program.body}</p>
            </article>)}
          </div>
        )}
      </div>
    </section>
  )
}

export function AdoptablePets() {
  const [pets, setPets] = useState<CmsPet[]>([])
  useEffect(() => { let active=true; cmsApi.pets().then(value=>{if(active)setPets(value)}).catch(()=>{}); return ()=>{active=false} }, [])
  if (!pets.length) return null
  return <section className="section-wrap cms-home-section"><div className="cms-section-heading"><div><span className="eyebrow">READY FOR A HOME</span><h2>Meet your new<br/><em>best friend.</em></h2></div></div><div className="editorial-grid">{pets.slice(0,3).map(pet=><article className="editorial-card" key={pet.id}>{pet.image_url&&<img src={pet.image_url} alt={pet.name} loading="lazy"/>}<div className="editorial-card-copy"><span className="category-badge">{pet.species} · {pet.age_label||'Age unknown'}</span><h3>{pet.name}</h3><p>{pet.summary}</p></div></article>)}</div></section>
}

function CmsBlockCard({ block, navigate }: { block: CmsBlock; navigate: Navigate }) {
  return (
    <article className="cms-block-card">
      <span className="eyebrow">{block.section === 'home' ? 'OUR PROMISE' : 'GOOD PAWS RESCUE'}</span>
      <h2>{block.title}</h2>
      <p>{block.body}</p>
      {block.cta_label && block.cta_url && (
        <a className="text-link" href={block.cta_url} onClick={(event) => {
          if (block.cta_url?.startsWith('/')) { event.preventDefault(); navigate(block.cta_url) }
        }}>{block.cta_label} <span aria-hidden="true">→</span></a>
      )}
    </article>
  )
}

export function AboutEditorial({ navigate }: { navigate: Navigate }) {
  const { data: blocks, loading, error, isFallback } = useCmsBlocks('about')
  return (
    <main className="cms-about-page">
      <section className="cms-about-hero">
        <span className="eyebrow">WHO WE ARE · GOOD PAWS RESCUE</span>
        <h1>Better beginnings.<br /><em>Brighter tomorrows.</em></h1>
        <p>Every animal deserves a safe place to land, and every caring person deserves support along the way.</p>
      </section>
      <section className="section-wrap cms-about-blocks">
        <SourceNotice error={error} isFallback={isFallback} />
        {loading ? <div className="editorial-skeleton" /> : blocks.map((block) => (
          <article className="cms-about-block" key={block.key}>
            {block.media_url && <img src={block.media_url} alt="" loading="lazy" />}
            <div><span className="section-label">OUR MISSION</span><h2>{block.title}</h2><p>{block.body}</p>
              {block.cta_label && block.cta_url && <a className="text-link" href={block.cta_url} onClick={(event) => {
                if (block.cta_url?.startsWith('/')) { event.preventDefault(); navigate(block.cta_url) }
              }}>{block.cta_label} <span aria-hidden="true">→</span></a>}
            </div>
          </article>
        ))}
      </section>
    </main>
  )
}

export function BlogPage({ navigate }: { navigate: Navigate }) {
  const [filters, setFilters] = useState<PostFilters>({ page: 1, per_page: 9 })
  const [query, setQuery] = useState('')
  const { data, loading, error, isFallback } = usePosts(filters)
  const [categories, setCategories] = useState(fallbackCategories)
  const [categoryError, setCategoryError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    cmsApi.categories().then((items) => { if (active) setCategories(items) })
      .catch((cause: unknown) => { if (active) setCategoryError(cause instanceof Error ? cause.message : 'Categories are temporarily unavailable.') })
    return () => { active = false }
  }, [])

  const lead = data.items.find((post) => post.is_featured) ?? data.items[0]
  const stories = data.items.filter((post) => post.id !== lead?.id)

  function search(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setFilters((current) => ({ ...current, q: query.trim(), page: 1 }))
  }

  return (
    <main className="blog-page">
      <section className="blog-heading section-wrap">
        <div><span className="eyebrow">GOOD PAWS JOURNAL</span><h1>Stories of care,<br /><em>courage & connection.</em></h1></div>
        <p>Field notes, rescue stories, and the good people making a difference for animals in our community.</p>
      </section>
      <section className="section-wrap blog-feed">
        <div className="blog-controls">
          <div className="category-filters" aria-label="Filter stories by category">
            <button type="button" className={!filters.category ? 'filter-pill active' : 'filter-pill'} onClick={() => setFilters((current) => ({ ...current, category: '', page: 1 }))}>All stories</button>
            {categories.map((category) => <button type="button" className={filters.category === category.slug ? 'filter-pill active' : 'filter-pill'} key={category.id} onClick={() => setFilters((current) => ({ ...current, category: category.slug, page: 1 }))}>{category.name}</button>)}
          </div>
          <form className="blog-search" onSubmit={search}>
            <label className="visually-hidden" htmlFor="story-search">Search stories</label>
            <input id="story-search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search stories" />
            <button type="submit" aria-label="Search stories">⌕</button>
          </form>
        </div>
        <SourceNotice error={error ?? categoryError} isFallback={isFallback || Boolean(categoryError)} />
        {loading && <div className="editorial-grid"><div className="editorial-skeleton" /><div className="editorial-skeleton" /><div className="editorial-skeleton" /></div>}
        {!loading && data.items.length === 0 && <div className="blog-empty"><h2>No stories found yet.</h2><p>Try another search or choose a different topic.</p></div>}
        {!loading && lead && (
          <>
            <div className="blog-lead"><StoryCard post={lead} navigate={navigate} featured /></div>
            {stories.length > 0 && <div className="editorial-grid">{stories.map((post) => <StoryCard key={post.id} post={post} navigate={navigate} />)}</div>}
            <div className="pagination">
              <span>{data.total} {data.total === 1 ? 'story' : 'stories'}</span>
              <div>
                <button type="button" disabled={data.currentPage <= 1} onClick={() => setFilters((current) => ({ ...current, page: Math.max(1, (current.page ?? 1) - 1) }))}>← Previous</button>
                <span>Page {data.currentPage} of {data.lastPage}</span>
                <button type="button" disabled={data.currentPage >= data.lastPage} onClick={() => setFilters((current) => ({ ...current, page: (current.page ?? 1) + 1 }))}>Next →</button>
              </div>
            </div>
          </>
        )}
      </section>
    </main>
  )
}

export function ArticlePage({ slug, navigate }: { slug: string; navigate: Navigate }) {
  const { data: post, loading, error, isFallback } = usePostDetail(slug)
  const { data: recent } = usePosts({ per_page: 4 })
  const related = useMemo(() => {
    if (!post) return []
    return (post.related_posts?.length ? post.related_posts : recent.items.filter((item) => item.slug !== slug && item.category_id === post.category_id)).slice(0, 3)
  }, [post, recent.items, slug])

  if (loading) return <main className="section-wrap article-loading"><div className="editorial-skeleton" /></main>
  if (!post) return <main className="section-wrap blog-empty"><h1>Story not found</h1><p>{error}</p><button className="button button-primary" type="button" onClick={() => navigate('/blog')}>Back to stories</button></main>

  return (
    <main className="article-page">
      <SourceNotice error={error} isFallback={isFallback} />
      <article>
        <div className="article-heading">
          <a className="back-to-blog" href="/blog" onClick={(event) => { event.preventDefault(); navigate('/blog') }}>← All stories</a>
          <span className="category-badge">{post.category?.name ?? 'Rescue story'}</span>
          <h1>{post.title}</h1>
          <p className="article-excerpt">{post.excerpt}</p>
          <div className="article-byline">
            <span className="byline-avatar" aria-hidden="true">{post.author_name.slice(0, 1)}</span>
            <span><strong>{post.author_name}</strong><small>{post.author_role}</small></span>
            <span className="article-date">{formatDate(post.published_at)} · {post.read_time_minutes} min read</span>
          </div>
        </div>
        <img className="article-cover" src={post.featured_image_url} alt="" />
        <MarkdownBody content={post.content} />
        <div className="article-content article-endmatter">
          <div className="article-tags">{post.tags.map((tag) => <span className="filter-pill" key={tag.id}>#{tag.name}</span>)}</div>
          <button className="share-story" type="button" onClick={() => {
            if (navigator.share) void navigator.share({ title: post.title, url: window.location.href })
            else void navigator.clipboard.writeText(window.location.href)
          }}>Share this story ↗</button>
        </div>
      </article>
      {related.length > 0 && <section className="section-wrap related-stories"><div className="cms-section-heading"><div><span className="eyebrow">KEEP READING</span><h2>Related stories</h2></div></div><div className="editorial-grid">{related.map((item) => <StoryCard key={item.id} post={item} navigate={navigate} />)}</div></section>}
    </main>
  )
}

export function CmsAdminPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem('cms_admin_token') ?? '')
  const [tokenDraft, setTokenDraft] = useState(token)
  const [email, setEmail] = useState('admin@petnonprofit.test')
  const [password, setPassword] = useState('')
  const [pets, setPets] = useState<CmsPet[]>([])
  const [posts, setPosts] = useState<CmsPost[]>([])
  const [categories, setCategories] = useState<CmsCategory[]>(fallbackCategories)
  const [availableTags, setAvailableTags] = useState<CmsTag[]>([])
  const [blocks, setBlocks] = useState<CmsBlock[]>([])
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'draft' | 'published'>('all')
  const emptyPost: Partial<CmsPost> = { title: '', slug: '', excerpt: '', content: '', category_id: categories[0]?.id ?? 1, author_name: '', author_role: '', featured_image_url: '', read_time_minutes: 3, is_featured: false, status: 'draft', published_at: null }
  const [draft, setDraft] = useState<Partial<CmsPost>>(emptyPost)

  async function loadAdminContent(activeToken: string) {
    setBusy(true); setError('')
    try {
      const [postResult, categoryResult, blockResult, tagResult, petResult] = await Promise.all([
        cmsApi.adminPosts(activeToken), cmsApi.categories(), cmsApi.adminBlocks(activeToken), cmsApi.tags(), cmsApi.adminPets(activeToken),
      ])
      setPosts(postResult); setCategories(categoryResult); setBlocks(blockResult); setAvailableTags(tagResult); setPets(petResult)
      setNotice('CMS content loaded.')
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to load the CMS dashboard.')
    } finally { setBusy(false) }
  }

  async function loginWithPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError('')
    try { const result=await cmsApi.login(email,password); sessionStorage.setItem('cms_admin_token',result.token); setToken(result.token); setTokenDraft(result.token) }
    catch(cause) { setError(cause instanceof Error?cause.message:'Unable to sign in.') }
    finally { setBusy(false) }
  }

  useEffect(() => {
    if (!token) return
    const timer = window.setTimeout(() => { void loadAdminContent(token) }, 0)
    return () => window.clearTimeout(timer)
  }, [token])

  function startNewPost() {
    setSelectedId(null)
    setDraft({ ...emptyPost, category_id: categories[0]?.id ?? 1 })
  }

  function editPost(post: CmsPost) {
    setSelectedId(post.id)
    setDraft({ ...post, tag_ids: post.tags.map((tag) => tag.id) } as Partial<CmsPost>)
  }

  async function savePost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token) return
    setBusy(true); setError(''); setNotice('')
    try {
      const { tags, ...postFields } = draft
      await cmsApi.savePost({ ...postFields, tag_names: tags?.map((tag) => tag.name) }, token, selectedId ?? undefined)
      await loadAdminContent(token)
      setNotice(draft.status === 'published'
        ? (selectedId ? 'Story updated and published.' : 'Story published and added to the site.')
        : (selectedId ? 'Draft saved. It is not visible publicly until published.' : 'Story saved as a draft. Publish it to make it visible on the site.'))
      startNewPost()
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to save this story.')
      setBusy(false)
    }
  }

  async function publishPost(post: CmsPost) {
    if (!token) return
    setBusy(true); setError(''); setNotice('')
    try {
      await cmsApi.savePost({
        ...post,
        status: 'published',
        published_at: post.published_at ?? new Date().toISOString(),
        tag_names: post.tags.map((tag) => tag.name),
      }, token, post.id)
      await loadAdminContent(token)
      setNotice(`“${post.title}” is published and visible on the site.`)
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to publish this story.')
      setBusy(false)
    }
  }

  async function publishPostNow(post: CmsPost) {
    if (!token) return
    setBusy(true); setError(''); setNotice('')
    try {
      await cmsApi.savePost({ ...post, status: 'published', published_at: new Date().toISOString(), tag_names: post.tags.map((tag) => tag.name) }, token, post.id)
      await loadAdminContent(token)
      setNotice(`“${post.title}” is published and visible on the Stories page now.`)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to publish this story.'); setBusy(false) }
  }

  async function deletePost(post: CmsPost) {
    if (!token || !window.confirm(`Delete “${post.title}”? This cannot be undone.`)) return
    setBusy(true); setError('')
    try { await cmsApi.deletePost(post.id, token); await loadAdminContent(token); setNotice('Story deleted.'); if (selectedId === post.id) startNewPost() }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to delete this story.'); setBusy(false) }
  }

  async function createCategory(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!token) return
    const form = event.currentTarget
    const formData = new FormData(form)
    setBusy(true); setError('')
    try {
      await cmsApi.saveCategory({ name: String(formData.get('name')), description: String(formData.get('description')) }, token)
      await loadAdminContent(token); form.reset(); setNotice('Category created.')
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to create category.'); setBusy(false) }
  }

  async function deleteCategory(category: CmsCategory) {
    if (!token || !window.confirm(`Delete category “${category.name}”?`)) return
    setBusy(true); setError('')
    try { await cmsApi.deleteCategory(category.id, token); await loadAdminContent(token); setNotice('Category deleted.') }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to delete category.'); setBusy(false) }
  }

  async function saveBlock(block: CmsBlock) {
    if (!token) return
    setBusy(true); setError('')
    try { await cmsApi.saveBlock(block, token, block.id); await loadAdminContent(token); setNotice(`“${block.title}” updated.`) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Unable to update this page block.'); setBusy(false) }
  }

  async function deleteBlock(block:CmsBlock) { if(!token||!window.confirm(`Delete block “${block.key}”?`))return; try{await cmsApi.deleteBlock(block.id,token);await loadAdminContent(token);setNotice('Page block deleted.')}catch(cause){setError(cause instanceof Error?cause.message:'Unable to delete page block.')} }
  async function createBlock(event:React.FormEvent<HTMLFormElement>) { event.preventDefault(); if(!token)return; const form=event.currentTarget; const fd=new FormData(form); try{await cmsApi.saveBlock({key:String(fd.get('key')),section:String(fd.get('section')),title:String(fd.get('title')),body:String(fd.get('body')),is_active:true},token);await loadAdminContent(token);form.reset();setNotice('Page block created.')}catch(cause){setError(cause instanceof Error?cause.message:'Unable to create page block.')} }

  if (!token) {
    return (
      <main className="cms-admin-login section-wrap">
        <span className="eyebrow">STAFF ACCESS</span><h1>Editorial dashboard</h1>
        <p>Sign in with your staff email and password, or paste a Sanctum personal access token.</p>
        {error && <p className="admin-message error" role="alert">{error}</p>}
        <form onSubmit={loginWithPassword}>
          <label htmlFor="cms-email">Email</label><input id="cms-email" type="email" value={email} onChange={event=>setEmail(event.target.value)} required />
          <label htmlFor="cms-password">Password</label><input id="cms-password" type="password" value={password} onChange={event=>setPassword(event.target.value)} required />
          <button className="button button-primary" disabled={busy} type="submit">Sign in</button>
        </form>
        <form onSubmit={(event) => { event.preventDefault(); sessionStorage.setItem('cms_admin_token', tokenDraft); setToken(tokenDraft.trim()) }}>
          <label htmlFor="cms-token">Access token</label>
          <input id="cms-token" type="password" autoComplete="current-password" value={tokenDraft} onChange={(event) => setTokenDraft(event.target.value)} required />
          <button className="button button-primary" type="submit">Continue to dashboard</button>
        </form>
      </main>
    )
  }

  const visiblePosts = posts.filter((post) =>
    `${post.title} ${post.status}`.toLowerCase().includes(search.toLowerCase())
    && (statusFilter === 'all' || post.status === statusFilter))
  const selectedCategory = (id: number | null) => categories.find((category) => category.id === id)?.name ?? 'Uncategorized'

  return (
    <main className="cms-admin-page section-wrap">
      <div className="cms-admin-heading"><div><span className="eyebrow">GOOD PAWS RESCUE</span><h1>Editorial dashboard</h1></div><button className="text-link" type="button" onClick={() => { sessionStorage.removeItem('cms_admin_token'); setToken(''); setTokenDraft('') }}>Sign out</button></div>
      {error && <p className="admin-message error" role="alert">{error}</p>}{notice && <p className="admin-message" role="status">{notice}</p>}
      <div className="cms-admin-layout">
        <section className="admin-panel">
          <div className="admin-list-heading"><h2>Stories <span>{posts.length}</span></h2><button className="button button-primary" type="button" onClick={startNewPost}>New story +</button></div>
          {posts.some((post) => post.status === 'draft') && <p className="admin-draft-hint">Drafts are saved in the dashboard but are not shown on the public site. Publish a draft to make it visible.</p>}
          <label className="visually-hidden" htmlFor="admin-search">Search stories</label><input id="admin-search" className="admin-search" placeholder="Search stories" value={search} onChange={(event) => setSearch(event.target.value)} />
          <label className="admin-status-filter">Filter by status<select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | 'draft' | 'published')}><option value="all">All stories</option><option value="published">Published</option><option value="draft">Drafts</option></select></label>
          <div className="admin-post-list">
            {visiblePosts.map((post) => <div className="admin-post-row" key={post.id}>
              <button type="button" className="admin-post-select" onClick={() => editPost(post)}><strong>{post.title}</strong><small>{selectedCategory(post.category_id)} · {isScheduled(post) ? `Scheduled for ${new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(post.published_at as string))}` : formatDate(post.published_at)}</small></button>
              <span className={`status-badge ${isScheduled(post) ? 'scheduled' : post.status}`}>{isScheduled(post) ? 'scheduled' : post.status}</span>
              {post.status === 'draft' && <button className="admin-publish-button" type="button" disabled={busy} onClick={() => void publishPost(post)}>Publish</button>}
              {isScheduled(post) && <button className="admin-publish-button" type="button" disabled={busy} onClick={() => void publishPostNow(post)}>Publish now</button>}
              {post.status === 'published' && !isScheduled(post) && <a className="admin-view-link" href={`/blog/${post.slug}`} target="_blank" rel="noreferrer">View</a>}
              <button type="button" className="icon-delete" aria-label={`Delete ${post.title}`} onClick={() => void deletePost(post)}>×</button>
            </div>)}
            {busy && posts.length === 0 && <p>Loading stories…</p>}
            {!busy && posts.length === 0 && <p>No stories yet. Create your first story.</p>}
          </div>
          <details className="admin-categories"><summary>Manage categories ({categories.length})</summary>
            <form onSubmit={createCategory}><input name="name" placeholder="Category name" required /><input name="description" placeholder="Description" /><button type="submit" disabled={busy}>Add category</button></form>
            {categories.map((category) => <div className="admin-category-row" key={category.id}><span>{category.name}</span><button type="button" onClick={async()=>{const name=window.prompt('Category name',category.name);if(name===null)return;try{await cmsApi.saveCategory({name,description:category.description??''},token,category.id);await loadAdminContent(token);setNotice('Category updated.')}catch(e){setError(e instanceof Error?e.message:'Unable to update category.')}}}>Edit</button><button type="button" aria-label={`Delete ${category.name}`} onClick={() => void deleteCategory(category)}>Delete</button></div>)}
          </details>
        </section>
        <section className="admin-panel admin-editor">
          <h2>{selectedId ? 'Edit story' : 'Create a story'}</h2>
          <form onSubmit={savePost}>
            <label>Title<input value={draft.title ?? ''} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required /></label>
            <label>Slug<input value={draft.slug ?? ''} onChange={(event) => setDraft({ ...draft, slug: event.target.value })} required /></label>
            <label>Excerpt<textarea rows={2} value={draft.excerpt ?? ''} onChange={(event) => setDraft({ ...draft, excerpt: event.target.value })} required /></label>
            <label>Article body (Markdown supported)<textarea rows={9} value={draft.content ?? ''} onChange={(event) => setDraft({ ...draft, content: event.target.value })} required /></label>
            <label>Cover image URL<input type="url" value={draft.featured_image_url ?? ''} onChange={(event) => setDraft({ ...draft, featured_image_url: event.target.value })} /></label>
            <div className="admin-fields-two">
              <label>Category<select value={draft.category_id ?? ''} onChange={(event) => setDraft({ ...draft, category_id: event.target.value ? Number(event.target.value) : null })}><option value="">Uncategorized</option>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
              <label>Read time (minutes)<input type="number" min="1" max="120" value={draft.read_time_minutes ?? 3} onChange={(event) => setDraft({ ...draft, read_time_minutes: Number(event.target.value) })} /></label>
            </div>
            <div className="admin-fields-two">
              <label>Author<input value={draft.author_name ?? ''} onChange={(event) => setDraft({ ...draft, author_name: event.target.value })} required /></label>
              <label>Author role<input value={draft.author_role ?? ''} onChange={(event) => setDraft({ ...draft, author_role: event.target.value })} required /></label>
            </div>
            <label>Publish date<input type="datetime-local" value={toLocalDateTimeInput(draft.published_at)} onChange={(event) => setDraft({ ...draft, published_at: event.target.value ? new Date(event.target.value).toISOString() : null })} /><small className="admin-help-text">A future date schedules the story; it will appear publicly at that time.</small></label>
            <label>Topics (select all that apply)<select multiple value={draft.tags?.map((tag) => tag.slug) ?? []} onChange={(event) => {
              const selected = Array.from(event.currentTarget.selectedOptions, (option) => option.value)
              setDraft({ ...draft, tags: availableTags.filter((tag) => selected.includes(tag.slug)) })
            }}>{availableTags.map((tag) => <option value={tag.slug} key={tag.id}>{tag.name}</option>)}</select></label>
            <div className="admin-checkboxes">
              <label><input type="checkbox" checked={Boolean(draft.is_featured)} onChange={(event) => setDraft({ ...draft, is_featured: event.target.checked })} /> Featured story</label>
              <label><input type="checkbox" checked={draft.status === 'published'} onChange={(event) => setDraft({ ...draft, status: event.target.checked ? 'published' : 'draft', published_at: event.target.checked ? draft.published_at ?? new Date().toISOString() : null })} /> Publish / schedule</label>
            </div>
            <div className="admin-preview"><strong>Live preview</strong><h3>{draft.title || 'Your story headline'}</h3><p>{draft.excerpt || 'Your excerpt will appear here.'}</p><MarkdownBody content={draft.content || 'Your article body will appear here.'} preview /></div>
            <button className="button button-primary" type="submit" disabled={busy}>{busy ? 'Saving…' : selectedId ? 'Save changes' : 'Create story'}</button>
          </form>
        </section>
      </div>
      <section className="admin-panel admin-blocks">
        <h2>Page blocks</h2><p>Update mission statements and impact highlights used across Home and About.</p>
        <form className="block-editor-form" onSubmit={createBlock}><h3>Add page block</h3><div className="admin-fields-two"><label>Key<input name="key" required /></label><label>Section<input name="section" placeholder="hero, mission, impact_stats, about" required /></label></div><label>Title<input name="title" required /></label><label>Body<textarea name="body" required /></label><button className="button button-primary">Create block</button></form>
        {blocks.map((block) => <details className="admin-block-editor" key={block.id}><summary>{block.section} / {block.key}</summary>
          <BlockEditor block={block} busy={busy} onSave={saveBlock} onDelete={()=>void deleteBlock(block)} />
        </details>)}
        {blocks.length === 0 && <p>Loading page blocks…</p>}
      </section>
      <PetsAdmin pets={pets} token={token} refresh={()=>loadAdminContent(token)} onError={setError} onNotice={setNotice} />
    </main>
  )
}

function PetsAdmin({pets,token,refresh,onError,onNotice}:{pets:CmsPet[];token:string;refresh:()=>void;onError:(s:string)=>void;onNotice:(s:string)=>void}) {
 const [draft,setDraft]=useState<Partial<CmsPet>>({name:'',species:'dog',status:'available',is_featured:false})
 async function submit(event:React.FormEvent<HTMLFormElement>){event.preventDefault();try{await cmsApi.savePet(draft,token,draft.id);setDraft({name:'',species:'dog',status:'available',is_featured:false});refresh();onNotice('Pet profile saved.')}catch(e){onError(e instanceof Error?e.message:'Unable to save pet.')}}
 async function remove(pet:CmsPet){if(!window.confirm(`Delete ${pet.name}?`))return;try{await cmsApi.deletePet(pet.id,token);refresh();onNotice('Pet deleted.')}catch(e){onError(e instanceof Error?e.message:'Unable to delete pet.')}}
 return <section className="admin-panel"><h2>Adoptable pets</h2><div className="admin-post-list">{pets.map(p=><div className="admin-post-row" key={p.id}><button type="button" className="admin-post-select" onClick={()=>setDraft(p)}><strong>{p.name}</strong><small>{p.species} · {p.status}</small></button><button type="button" onClick={()=>void remove(p)}>Delete</button></div>)}</div><form className="block-editor-form" onSubmit={submit}><h3>{draft.id?'Edit pet':'Add pet'}</h3><label>Name<input required value={draft.name??''} onChange={e=>setDraft({...draft,name:e.target.value})}/></label><div className="admin-fields-two"><label>Species<select value={draft.species??'dog'} onChange={e=>setDraft({...draft,species:e.target.value as CmsPet['species']})}><option>dog</option><option>cat</option><option>other</option></select></label><label>Status<select value={draft.status??'available'} onChange={e=>setDraft({...draft,status:e.target.value as CmsPet['status']})}><option>available</option><option>pending</option><option>adopted</option></select></label></div><label>Breed<input value={draft.breed??''} onChange={e=>setDraft({...draft,breed:e.target.value})}/></label><label>Age<input value={draft.age_label??''} onChange={e=>setDraft({...draft,age_label:e.target.value})}/></label><label>Image URL<input type="url" value={draft.image_url??''} onChange={e=>setDraft({...draft,image_url:e.target.value})}/></label><label>Summary<textarea value={draft.summary??''} onChange={e=>setDraft({...draft,summary:e.target.value})}/></label><label><input type="checkbox" checked={Boolean(draft.is_featured)} onChange={e=>setDraft({...draft,is_featured:e.target.checked})}/> Featured</label><button className="button button-primary">Save pet</button></form></section>
}

function BlockEditor({ block, busy, onSave, onDelete }: { block: CmsBlock; busy: boolean; onSave: (block: CmsBlock) => void; onDelete:()=>void }) {
  const [draft, setDraft] = useState(block)
  return <form className="block-editor-form" onSubmit={(event) => { event.preventDefault(); onSave(draft) }}>
    <label>Title<input value={draft.title} onChange={(event) => setDraft({ ...draft, title: event.target.value })} required /></label>
    <label>Body<textarea rows={4} value={draft.body} onChange={(event) => setDraft({ ...draft, body: event.target.value })} required /></label>
    <label>Image URL<input type="url" value={draft.media_url ?? ''} onChange={(event) => setDraft({ ...draft, media_url: event.target.value || null })} /></label>
    <div className="admin-fields-two"><label>Button label<input value={draft.cta_label ?? ''} onChange={(event) => setDraft({ ...draft, cta_label: event.target.value || null })} /></label><label>Button URL<input value={draft.cta_url ?? ''} onChange={(event) => setDraft({ ...draft, cta_url: event.target.value || null })} /></label></div>
    <label><input type="checkbox" checked={draft.is_active} onChange={(event) => setDraft({ ...draft, is_active: event.target.checked })} /> Active on the site</label>
    <button className="button button-primary" type="submit" disabled={busy}>Save block</button>
    <button type="button" disabled={busy} onClick={onDelete}>Delete block</button>
  </form>
}
