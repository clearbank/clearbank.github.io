function extractEndpointFields (document, path, method) {
  const operation = document.paths?.[path]?.[method.toLowerCase()]

  if (!operation) {
    throw new Error(`Cannot index endpoint: ${method.toUpperCase()} ${path} was not found.`)
  }

  const fields = new Set()
  const visited = new WeakSet()

  const resolve = value => {
    const references = new Set()

    while (value && value.$ref) {
      const reference = value.$ref

      if (!reference.startsWith('#/')) {
        throw new Error(`Cannot index external schema reference: ${reference}`)
      }

      if (references.has(reference)) {
        throw new Error(`Circular schema reference alias: ${reference}`)
      }

      references.add(reference)

      value = reference.slice(2).split('/').reduce((current, segment) => {
        const key = segment.replace(/~1/g, '/').replace(/~0/g, '~')
        return current && current[key]
      }, document)

      if (!value) {
        throw new Error(`Cannot resolve schema reference: ${reference}`)
      }
    }

    return value
  }

  const visitSchema = schema => {
    schema = resolve(schema)

    if (!schema || typeof schema !== 'object' || visited.has(schema)) {
      return
    }

    visited.add(schema)

    Object.entries(schema.properties || {}).forEach(([name, property]) => {
      fields.add(name)
      visitSchema(property)
    })

    if (schema.items) visitSchema(schema.items)

    for (const keyword of ['allOf', 'oneOf', 'anyOf']) {
      ;(schema[keyword] || []).forEach(visitSchema)
    }

    if (schema.additionalProperties && typeof schema.additionalProperties === 'object') {
      visitSchema(schema.additionalProperties)
    }
  }

  const visitContent = payload => {
    payload = resolve(payload)
    const schema = payload?.content?.['application/json']?.schema
    if (schema) visitSchema(schema)
  }

  const parameters = new Map()

  for (const parameter of [
    ...(document.paths[path].parameters || []),
    ...(operation.parameters || [])
  ]) {
    const resolved = resolve(parameter)
    parameters.set(`${resolved.in}:${resolved.name}`, resolved)
  }

  parameters.forEach(parameter => {
    fields.add(parameter.name)
    if (parameter.schema) visitSchema(parameter.schema)
    visitContent(parameter)
  })

  visitContent(operation.requestBody)
  Object.values(operation.responses || {}).forEach(visitContent)

  return [...fields]
}

module.exports = { extractEndpointFields }