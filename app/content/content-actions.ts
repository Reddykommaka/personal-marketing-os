"use server";

import {
  createContentItem,
  updateContentItem,
  deleteContentItem,
} from "@/lib/data/content";

export async function createContentAction(
  input: Parameters<typeof createContentItem>[0],
) {
  return createContentItem(input);
}

export async function updateContentAction(
  id: string,
  input: Parameters<typeof updateContentItem>[1],
) {
  return updateContentItem(id, input);
}

export async function deleteContentAction(id: string) {
  return deleteContentItem(id);
}
