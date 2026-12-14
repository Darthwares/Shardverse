// Stable, versioned names belong to packs. Shards only choose slots and options.
// Validate the whole recipe before any factories add meshes or colliders.
export function library(...packs) {
  const entries = new Map();
  for (const pack of packs) {
    for (const { id, create, needs = [], title } of pack.items) {
      if (
        !/^[a-z][a-z0-9-]*\/[a-z][a-z0-9-]*@[1-9]\d*$/.test(id) ||
        typeof create !== "function" ||
        !title ||
        !pack.author ||
        !pack.usage ||
        !Array.isArray(needs)
      )
        throw new Error("Invalid asset " + id);
      if (entries.has(id)) throw new Error("Duplicate asset " + id);
      entries.set(id, {
        id,
        title,
        create,
        needs,
        author: pack.author,
        usage: pack.usage,
      });
    }
  }
  return {
    list: () =>
      Array.from(entries.values(), ({ create, ...meta }) => ({
        ...meta,
        needs: [...meta.needs],
      })),
    load(recipe, context) {
      const jobs = Object.entries(recipe).map(([slot, selection]) => {
        const { id, options = {} } =
          typeof selection === "string" ? { id: selection } : selection;
        const item = entries.get(id);
        if (!item) throw new Error("Unknown asset " + id + " in " + slot);
        for (const key of item.needs)
          if (context[key] == null) throw new Error(id + " needs " + key);
        return [slot, () => item.create(context, options)];
      });
      return Object.fromEntries(jobs.map(([slot, create]) => [slot, create()]));
    },
  };
}
