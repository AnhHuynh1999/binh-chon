'use server'

import { revalidatePath } from 'next/cache'
import { setOpen } from '@/lib/polls'

export async function toggleAction(key: string, open: boolean) {
  await setOpen(key, open)
  revalidatePath(`/m/${key}`)
}
