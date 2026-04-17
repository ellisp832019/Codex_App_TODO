import { useEffect, useState, type FormEvent, type KeyboardEvent } from 'react'
import {
  CheckCheck,
  CircleDashed,
  Leaf,
  ListTodo,
  PencilLine,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react'

import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

type Filter = 'all' | 'active' | 'completed'

type Todo = {
  id: string
  title: string
  completed: boolean
  createdAt: number
}

const STORAGE_KEY = 'new-earth-todos'
const LEGACY_STORAGE_KEY = 'harbor-todos'
const dayFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
})

const filterLabels: Record<Filter, string> = {
  all: 'All',
  active: 'Growing',
  completed: 'Integrated',
}

function createTodoId() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }

  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

function readTodos(): Todo[] {
  if (typeof window === 'undefined') {
    return []
  }

  try {
    const storedValue =
      window.localStorage.getItem(STORAGE_KEY) ??
      window.localStorage.getItem(LEGACY_STORAGE_KEY)

    if (!storedValue) {
      return []
    }

    if (!window.localStorage.getItem(STORAGE_KEY)) {
      window.localStorage.setItem(STORAGE_KEY, storedValue)
    }

    const parsedValue: unknown = JSON.parse(storedValue)

    if (!Array.isArray(parsedValue)) {
      return []
    }

    return parsedValue.flatMap((item) => {
      if (typeof item !== 'object' || item === null) {
        return []
      }

      const todo = item as Record<string, unknown>
      const title =
        typeof todo.title === 'string' ? todo.title.trim().slice(0, 180) : ''

      if (
        typeof todo.id !== 'string' ||
        typeof todo.completed !== 'boolean' ||
        typeof todo.createdAt !== 'number' ||
        !title
      ) {
        return []
      }

      return [
        {
          id: todo.id,
          title,
          completed: todo.completed,
          createdAt: todo.createdAt,
        },
      ]
    })
  } catch {
    return []
  }
}

function App() {
  const [todos, setTodos] = useState<Todo[]>(() => readTodos())
  const [draft, setDraft] = useState('')
  const [filter, setFilter] = useState<Filter>('all')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editingValue, setEditingValue] = useState('')

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
      window.localStorage.removeItem(LEGACY_STORAGE_KEY)
    } catch {
      // Ignore storage write failures so the UI remains usable.
    }
  }, [todos])

  const totalCount = todos.length
  const completedCount = todos.filter((todo) => todo.completed).length
  const activeCount = totalCount - completedCount
  const completionRate =
    totalCount === 0 ? 0 : Math.round((completedCount / totalCount) * 100)

  const visibleTodos = todos.filter((todo) => {
    if (filter === 'active') {
      return !todo.completed
    }

    if (filter === 'completed') {
      return todo.completed
    }

    return true
  })

  const countsByFilter: Record<Filter, number> = {
    all: totalCount,
    active: activeCount,
    completed: completedCount,
  }

  const emptyStateMessage =
    filter === 'all'
      ? 'Plant your first intention to begin tending the day.'
      : filter === 'active'
        ? 'Everything in your field is settled. Add a new intention or reopen one that still needs care.'
        : 'Integrated intentions will gather here as you move them through your day.'

  function handleAddTodo(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    const title = draft.trim().slice(0, 180)

    if (!title) {
      return
    }

    setTodos((currentTodos) => [
      {
        id: createTodoId(),
        title,
        completed: false,
        createdAt: Date.now(),
      },
      ...currentTodos,
    ])
    setDraft('')
  }

  function toggleTodo(id: string) {
    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === id ? { ...todo, completed: !todo.completed } : todo,
      ),
    )
  }

  function removeTodo(id: string) {
    setTodos((currentTodos) => currentTodos.filter((todo) => todo.id !== id))

    if (editingId === id) {
      setEditingId(null)
      setEditingValue('')
    }
  }

  function startEditing(todo: Todo) {
    setEditingId(todo.id)
    setEditingValue(todo.title)
  }

  function cancelEditing() {
    setEditingId(null)
    setEditingValue('')
  }

  function saveEditing() {
    if (!editingId) {
      return
    }

    const nextTitle = editingValue.trim().slice(0, 180)

    if (!nextTitle) {
      return
    }

    setTodos((currentTodos) =>
      currentTodos.map((todo) =>
        todo.id === editingId ? { ...todo, title: nextTitle } : todo,
      ),
    )
    setEditingId(null)
    setEditingValue('')
  }

  function handleEditKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Escape') {
      event.preventDefault()
      cancelEditing()
    }
  }

  function toggleAllTodos() {
    const shouldCompleteAll = todos.some((todo) => !todo.completed)

    setTodos((currentTodos) =>
      currentTodos.map((todo) => ({
        ...todo,
        completed: shouldCompleteAll,
      })),
    )
  }

  function clearCompleted() {
    setTodos((currentTodos) => currentTodos.filter((todo) => !todo.completed))
  }

  return (
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[36rem] overflow-hidden"
      >
        <div className="animate-breathe absolute left-[-5rem] top-14 size-72 rounded-full bg-primary/18 blur-3xl" />
        <div className="animate-breathe-delayed absolute right-[-4rem] top-8 size-80 rounded-full bg-accent/18 blur-3xl" />
        <div className="absolute left-1/2 top-24 size-[28rem] -translate-x-1/2 rounded-full border border-white/30" />
        <div className="absolute left-1/2 top-32 size-[23rem] -translate-x-1/2 rounded-full border border-white/20" />
      </div>

      <main className="container animate-rise py-10 md:py-14">
        <section className="mb-8 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl space-y-4">
            <Badge
              variant="outline"
              className="w-fit rounded-full border-primary/20 bg-white/65 px-4 py-1.5 text-[11px] uppercase tracking-[0.28em] text-primary shadow-sm shadow-primary/10"
            >
              <Sparkles className="size-3" />
              New Earth planner
            </Badge>
            <div className="space-y-3">
              <h1 className="text-balance text-4xl font-semibold tracking-[-0.06em] text-foreground sm:text-5xl lg:text-6xl">
                New Earth keeps your intentions grounded, clear, and growing.
              </h1>
              <p className="max-w-xl text-base leading-7 text-muted-foreground sm:text-lg">
                A gentle task sanctuary for daily rituals and meaningful work.
                Capture intentions, tend them in place, filter what matters,
                and keep your progress rooted on this device between refreshes.
              </p>
            </div>
          </div>

          <Card className="w-full max-w-md border-white/60 bg-card/80 shadow-2xl shadow-primary/10 backdrop-blur-xl">
            <CardHeader className="pb-4">
              <CardDescription className="text-xs uppercase tracking-[0.22em] text-primary/70">
                Field reading
              </CardDescription>
              <CardTitle className="text-2xl">
                {activeCount === 0
                  ? 'Your field feels clear'
                  : `${activeCount} intention${activeCount === 1 ? '' : 's'} still growing`}
              </CardTitle>
            </CardHeader>
            <CardContent className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-3xl bg-secondary/70 p-4">
                <p className="text-sm text-muted-foreground">Total</p>
                <p className="mt-2 text-3xl font-semibold text-foreground">
                  {totalCount}
                </p>
              </div>
              <div className="rounded-3xl bg-primary/10 p-4">
                <p className="text-sm text-muted-foreground">Growing</p>
                <p className="mt-2 text-3xl font-semibold text-primary">
                  {activeCount}
                </p>
              </div>
              <div className="rounded-3xl bg-accent/25 p-4">
                <p className="text-sm text-muted-foreground">Integrated</p>
                <p className="mt-2 text-3xl font-semibold text-accent-foreground">
                  {completedCount}
                </p>
              </div>
            </CardContent>
          </Card>
        </section>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.55fr)_minmax(320px,0.85fr)]">
          <Card className="border-white/60 bg-card/80 shadow-2xl shadow-primary/10 backdrop-blur-xl">
            <CardHeader className="gap-4 border-b border-border/70 pb-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="space-y-2">
                  <CardDescription className="text-xs uppercase tracking-[0.22em] text-primary/70">
                    Sacred workspace
                  </CardDescription>
                  <CardTitle className="text-3xl">Your intention garden</CardTitle>
                  <p className="max-w-xl text-sm leading-6 text-muted-foreground">
                    Keep the day uncluttered, refine tasks in place, and release
                    completed work whenever the cycle feels complete.
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Badge variant="secondary" className="rounded-full px-3 py-1">
                    <ListTodo className="size-3.5" />
                    {totalCount} intention{totalCount === 1 ? '' : 's'}
                  </Badge>
                  <Badge variant="success" className="rounded-full px-3 py-1">
                    <Leaf className="size-3.5" />
                    Rooted locally
                  </Badge>
                </div>
              </div>

              <form
                onSubmit={handleAddTodo}
                className="rounded-[28px] border border-border/70 bg-background/70 p-3 shadow-[0_20px_60px_-36px_hsl(var(--primary)/0.5)]"
              >
                <div className="flex flex-col gap-3 md:flex-row">
                  <Input
                    aria-label="New todo"
                    className="h-14 border-0 bg-transparent px-4 text-base shadow-none focus-visible:ring-0"
                    maxLength={180}
                    placeholder="Plant a new intention or practical next step..."
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                  />
                  <Button
                    className="h-14 rounded-2xl px-6"
                    size="lg"
                    type="submit"
                  >
                    <Plus />
                    Plant intention
                  </Button>
                </div>
              </form>
            </CardHeader>

            <CardContent className="space-y-6 pt-6">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                <div className="flex flex-wrap gap-2">
                  {(Object.keys(filterLabels) as Filter[]).map((value) => (
                    <Button
                      key={value}
                      className="rounded-full"
                      size="sm"
                      type="button"
                      variant={filter === value ? 'default' : 'outline'}
                      onClick={() => setFilter(value)}
                    >
                      {filterLabels[value]}
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[11px] font-semibold',
                          filter === value
                            ? 'bg-primary-foreground/15 text-primary-foreground'
                            : 'bg-primary/10 text-primary',
                        )}
                      >
                        {countsByFilter[value]}
                      </span>
                    </Button>
                  ))}
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={toggleAllTodos}
                    disabled={totalCount === 0}
                  >
                    <CheckCheck />
                    {activeCount === 0 ? 'Reopen all' : 'Mark all integrated'}
                  </Button>
                  <Button
                    size="sm"
                    type="button"
                    variant="ghost"
                    onClick={clearCompleted}
                    disabled={completedCount === 0}
                  >
                    <Trash2 />
                    Clear integrated
                  </Button>
                </div>
              </div>

              {visibleTodos.length > 0 ? (
                <ul className="space-y-3">
                  {visibleTodos.map((todo) => (
                    <li key={todo.id}>
                      <Card
                        className={cn(
                          'border-border/70 bg-card/80 shadow-sm transition-all',
                          todo.completed
                            ? 'opacity-80'
                            : 'shadow-primary/5 hover:-translate-y-0.5 hover:shadow-md',
                        )}
                      >
                        <CardContent className="flex flex-col gap-4 p-4 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex min-w-0 flex-1 gap-4">
                            <Checkbox
                              checked={todo.completed}
                              aria-label={`Mark ${todo.title} as ${
                                todo.completed ? 'incomplete' : 'complete'
                              }`}
                              className="mt-1"
                              onCheckedChange={() => toggleTodo(todo.id)}
                            />

                            <div className="min-w-0 flex-1 space-y-3">
                              {editingId === todo.id ? (
                                <form
                                  className="flex flex-col gap-3"
                                  onSubmit={(event) => {
                                    event.preventDefault()
                                    saveEditing()
                                  }}
                                >
                                  <Input
                                    autoFocus
                                    maxLength={180}
                                    value={editingValue}
                                    onChange={(event) =>
                                      setEditingValue(event.target.value)
                                    }
                                    onKeyDown={handleEditKeyDown}
                                  />
                                  <div className="flex flex-wrap gap-2">
                                    <Button
                                      size="sm"
                                      type="submit"
                                      disabled={!editingValue.trim()}
                                    >
                                      Save
                                    </Button>
                                    <Button
                                      size="sm"
                                      type="button"
                                      variant="ghost"
                                      onClick={cancelEditing}
                                    >
                                      Cancel
                                    </Button>
                                  </div>
                                </form>
                              ) : (
                                <>
                                  <div className="flex flex-wrap items-center gap-2">
                                    <p
                                      className={cn(
                                        'text-base font-medium leading-6 text-foreground',
                                        todo.completed &&
                                          'text-muted-foreground line-through decoration-2',
                                      )}
                                    >
                                      {todo.title}
                                    </p>
                                    <Badge
                                      variant={
                                        todo.completed ? 'success' : 'outline'
                                      }
                                      className="rounded-full"
                                    >
                                      {todo.completed ? 'Integrated' : 'Growing'}
                                    </Badge>
                                  </div>
                                  <div className="flex flex-wrap items-center gap-3 text-sm text-muted-foreground">
                                    <span>
                                      Created {dayFormatter.format(todo.createdAt)}
                                    </span>
                                    <span className="hidden h-1 w-1 rounded-full bg-border sm:block" />
                                    <span>
                                      {todo.completed
                                        ? 'Ready to release'
                                        : 'Receiving your attention'}
                                    </span>
                                  </div>
                                </>
                              )}
                            </div>
                          </div>

                          {editingId !== todo.id ? (
                            <div className="flex shrink-0 gap-2 self-end sm:self-center">
                              <Button
                                aria-label={`Edit ${todo.title}`}
                                size="icon"
                                type="button"
                                variant="ghost"
                                onClick={() => startEditing(todo)}
                              >
                                <PencilLine />
                              </Button>
                              <Button
                                aria-label={`Delete ${todo.title}`}
                                size="icon"
                                type="button"
                                variant="ghost"
                                onClick={() => removeTodo(todo.id)}
                              >
                                <Trash2 />
                              </Button>
                            </div>
                          ) : null}
                        </CardContent>
                      </Card>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="rounded-[32px] border border-dashed border-border bg-background/60 px-6 py-12 text-center">
                  <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
                    <CircleDashed className="size-6" />
                  </div>
                  <h2 className="mt-5 text-2xl font-semibold">
                    The garden is quiet
                  </h2>
                  <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground">
                    {emptyStateMessage}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="grid gap-6">
            <Card className="border-white/60 bg-card/80 shadow-xl shadow-primary/10 backdrop-blur-xl">
              <CardHeader>
                <CardDescription className="text-xs uppercase tracking-[0.22em] text-primary/70">
                  Energy flow
                </CardDescription>
                <CardTitle className="text-2xl">
                  {totalCount === 0
                    ? 'Start with one clear intention'
                    : `${completionRate}% in harmony`}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <span>Progress</span>
                    <span>{completionRate}%</span>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-secondary">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-primary via-accent to-success transition-all duration-500"
                      style={{
                        width: totalCount === 0 ? '0%' : `${completionRate}%`,
                      }}
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 xl:grid-cols-1">
                  <div className="rounded-3xl bg-background/80 p-4">
                    <p className="text-sm text-muted-foreground">Growing</p>
                    <p className="mt-2 text-2xl font-semibold text-foreground">
                      {activeCount}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-background/80 p-4">
                    <p className="text-sm text-muted-foreground">Integrated</p>
                    <p className="mt-2 text-2xl font-semibold text-foreground">
                      {completedCount}
                    </p>
                  </div>
                  <div className="rounded-3xl bg-background/80 p-4">
                    <p className="text-sm text-muted-foreground">Rooted</p>
                    <p className="mt-2 text-2xl font-semibold text-foreground">
                      Browser
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-white/60 bg-card/80 shadow-xl shadow-primary/10 backdrop-blur-xl">
              <CardHeader>
                <CardDescription className="text-xs uppercase tracking-[0.22em] text-primary/70">
                  Grounding
                </CardDescription>
                <CardTitle className="text-2xl">Rooted in your browser</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-6 text-muted-foreground">
                <div className="rounded-3xl bg-secondary/60 p-4 text-foreground">
                  Every change settles into `localStorage`, so refreshes and
                  browser restarts keep your intentions intact on this device.
                </div>
                <div className="rounded-3xl border border-border/70 bg-background/80 p-4">
                  Add tasks with the form, click the pencil to edit inline, then
                  use the filters to focus on what is still growing or already
                  integrated.
                </div>
                <div className="rounded-3xl border border-dashed border-border/80 bg-background/60 p-4">
                  Clear integrated items any time. Everything else remains in
                  place until you choose to change it.
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
