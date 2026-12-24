// Compile-only contract tests, run by tsc as part of npm run build.
import { useMutation, usePaginatedQuery, useQuery } from "../src/lib/index.js"
import { mutation, query } from "./generated/tether.js"

type Message = { body: string, id: number }

export function useTypedHooks(room: string) {
    const flat = useQuery(query.getMessages, { room })
    const nested = useQuery(query.messages.getMessages, room ? { room, limit: 10 } : "pass")
    const count = useQuery(query.messages)
    const page = usePaginatedQuery(query.messages.page, { room })
    const { mutate } = useMutation(mutation.messages.getMessages)
    const sent: Promise<Message> = mutate({ room, body: "hello" })
    const messages: Message[] | undefined = flat.data
    const body: string | undefined = nested.data?.[0].body
    const total: number | undefined = count.data
    const id: number | undefined = page.data?.[0].id
    const lookup = useQuery(query.lookup)
    usePaginatedQuery(query.messages.page, "pass")
    usePaginatedQuery(query.lookup, { id: 1 })

    // @ts-expect-error A required input cannot be omitted.
    useQuery(query.getMessages)
    // @ts-expect-error The reference determines the type of room.
    useQuery(query.messages.getMessages, { room: 1 })
    // @ts-expect-error The input includes limit, not count.
    useQuery(query.getMessages, { room, count: 1 })
    // @ts-expect-error Unknown output must be narrowed before use.
    void lookup.data.id
    // @ts-expect-error A query's result is typed even with a conditional skip.
    void nested.data?.[0].invalid
    // @ts-expect-error Only the hook may set cursor bounds.
    usePaginatedQuery(query.messages.page, { room, StartCursor: "abc" })
    // @ts-expect-error Non-cursor arguments are still required.
    usePaginatedQuery(query.messages.page)
    // @ts-expect-error A plain array is not a page.
    usePaginatedQuery(query.getMessages, { room })
    // @ts-expect-error Data is flattened to Message[].
    void page.data?.[0].Data
    // @ts-expect-error A query is not a mutation.
    useMutation(query.messages.getMessages)
    // @ts-expect-error A mutation is not a query.
    useQuery(mutation.messages.getMessages, { room, body: "hello" })
    // @ts-expect-error The mutation requires body.
    mutate({ room })
    // @ts-expect-error The resolved message has no such property.
    void mutate({ room, body: "test" }).then(message => message.invalid)

    return { sent, messages, body, total, id }
}

export function useStringHooks() {
    useQuery("legacy")
    usePaginatedQuery("legacy", "pass")
    useMutation("legacy")
    const data: Message[] | undefined = useQuery<Message[]>("getMessages", {}).data
    const rows: Message[] | undefined = usePaginatedQuery<Message>("messages.page", {}).data
    const { mutate } = useMutation<{ id: number }, boolean>("delete")
    const result: Promise<boolean> = mutate({ id: 3 })
    return { data, rows, result }
}
