import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const authResponse = {
  accessToken: 'profile-test-token',
  user: { firstName: 'Ana', lastName: 'Prueba', email: 'ana@example.test' },
}

function response(status: number, body?: unknown): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    json: vi.fn().mockResolvedValue(body),
  } as unknown as Response
}

const remoteProfile = {
  career: 'Ingeniería en Sistemas',
  stage: 'Estoy avanzando en mi formación',
  objective: 'Conseguir mi primera experiencia IT',
  university: 'Universidad Ejemplo',
  graduationYear: 2027,
  selectedRoleId: 'backend-dev-jr',
}

describe('profile API persistence', () => {
  let fetchMock: ReturnType<typeof vi.fn<typeof fetch>>
  let api: typeof import('@/services/api')
  let storage: typeof import('@/services/storage').storage

  beforeEach(async () => {
    vi.resetModules()
    vi.stubGlobal('fetch', vi.fn())
    storage = (await import('@/services/storage')).storage
    storage.clear()
    fetchMock = vi.mocked(fetch)
    fetchMock.mockResolvedValueOnce(response(200, authResponse))
    api = await import('@/services/api')
    await api.login('ana@example.test', 'Password-123!')
    fetchMock.mockClear()
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    storage.clear()
  })

  it('reads the authenticated server profile instead of returning local session data', async () => {
    storage.setProfile({ career: 'Local vieja', stage: 'Local', objective: 'No autoritativo' })
    fetchMock.mockResolvedValueOnce(response(200, remoteProfile))

    await expect(api.getProfile()).resolves.toEqual(remoteProfile)
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock.mock.calls[0][0]).toBe('/api/v1/profile')
    expect(fetchMock.mock.calls[0][1]).toMatchObject({ method: undefined, credentials: 'include' })
    expect((fetchMock.mock.calls[0][1]?.headers as Headers).get('Authorization')).toBe('Bearer profile-test-token')
  })

  it('returns null when the backend has no profile and no safely associated legacy data', async () => {
    fetchMock.mockResolvedValueOnce(response(204))

    await expect(api.getProfile()).resolves.toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
  })

  it('migrates a local legacy profile only when its owner email matches the authenticated account', async () => {
    const legacyProfile = {
      career: 'Ingeniería en Informática',
      stage: 'Cursando materias intermedias',
      objective: 'Prepararme para una entrevista puntual',
    }
    storage.setAccount({ firstName: 'Ana', lastName: 'Prueba', email: 'ana@example.test' })
    storage.setProfile(legacyProfile)
    fetchMock
      .mockResolvedValueOnce(response(204))
      .mockResolvedValueOnce(response(200, legacyProfile))

    await expect(api.getProfile()).resolves.toEqual(legacyProfile)
    expect(fetchMock).toHaveBeenCalledTimes(2)
    expect(fetchMock.mock.calls[1][0]).toBe('/api/v1/profile')
    expect(fetchMock.mock.calls[1][1]).toMatchObject({ method: 'PUT' })
    expect(JSON.parse(String(fetchMock.mock.calls[1][1]?.body))).toMatchObject(legacyProfile)
  })

  it('does not import another account’s local profile and leaves that legacy data intact', async () => {
    const legacyProfile = { career: 'Perfil anterior', stage: 'Etapa anterior', objective: 'Objetivo anterior' }
    storage.setAccount({ firstName: 'Otra', lastName: 'Cuenta', email: 'otra@example.test' })
    storage.setProfile(legacyProfile)
    fetchMock
      .mockResolvedValueOnce(response(200, { ...authResponse, user: { ...authResponse.user, email: 'ana@example.test' } }))
      .mockResolvedValueOnce(response(204))
    await api.login('ana@example.test', 'Password-123!')
    fetchMock.mockClear()
    fetchMock.mockResolvedValueOnce(response(204))

    await expect(api.getProfile()).resolves.toBeNull()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(storage.getSession().profile).toEqual(legacyProfile)
  })

  it('preserves optional server fields while updating the three editable values', async () => {
    const updated = {
      ...remoteProfile,
      career: 'Tecnicatura en Desarrollo de Software o Programación',
      stage: 'Estoy terminando mi formación',
      objective: 'Transicionar desde otra profesión hacia IT',
    }
    fetchMock
      .mockResolvedValueOnce(response(200, remoteProfile))
      .mockResolvedValueOnce(response(200, updated))

    await expect(api.saveProfile(updated)).resolves.toEqual(updated)
    const put = fetchMock.mock.calls[1][1]
    expect(put?.method).toBe('PUT')
    expect(JSON.parse(String(put?.body))).toMatchObject({
      career: updated.career,
      stage: updated.stage,
      objective: updated.objective,
      university: 'Universidad Ejemplo',
      graduationYear: 2027,
    })
  })
})
