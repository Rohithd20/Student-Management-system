// Builds list/get/create/update/remove handlers for a simple resource.
module.exports = function crudController(model, label, buildFilter) {
  const notFound = (res) => res.status(404).json({ message: `${label} not found.` });
  return {
    list: async (req, res, next) => {
      try {
        const f = buildFilter ? buildFilter(req) : {};
        res.json({ data: await model.list(f.where, f.params) });
      } catch (e) { next(e); }
    },
    getOne: async (req, res, next) => {
      try {
        const row = await model.get(req.params.id);
        return row ? res.json({ data: row }) : notFound(res);
      } catch (e) { next(e); }
    },
    create: async (req, res, next) => {
      try {
        res.status(201).json({ message: `${label} added successfully.`, data: await model.create(req.body) });
      } catch (e) { next(e); }
    },
    update: async (req, res, next) => {
      try {
        const row = await model.update(req.params.id, req.body);
        return row ? res.json({ message: `${label} updated successfully.`, data: row }) : notFound(res);
      } catch (e) { next(e); }
    },
    remove: async (req, res, next) => {
      try {
        return (await model.remove(req.params.id))
          ? res.json({ message: `${label} deleted successfully.` })
          : notFound(res);
      } catch (e) { next(e); }
    },
  };
};
