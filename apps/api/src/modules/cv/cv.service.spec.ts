/* eslint-disable @typescript-eslint/no-explicit-any -- loose mocks */
import { jest } from '@jest/globals'
import { ForbiddenException, NotFoundException } from '@nestjs/common'
import { CvService } from './cv.service.js'

function f() {
  return jest.fn() as unknown as jest.Mock
}

function makeService() {
  const prisma: any = {
    cv: { findMany: f(), findUnique: f(), count: f(), create: f(), update: f(), delete: f() },
    personalInfo: { upsert: f() },
    experience: { create: f(), update: f(), delete: f(), aggregate: f() },
    education: { create: f(), update: f(), delete: f(), aggregate: f() },
    skill: { create: f(), update: f(), delete: f(), aggregate: f() },
    language: { create: f(), update: f(), delete: f(), aggregate: f() },
    certification: { create: f(), update: f(), delete: f(), aggregate: f() },
    $transaction: f(),
  }
  const config: any = { get: jest.fn(() => 20) }
  return { svc: new CvService(prisma, config), prisma }
}

const USER_ID = 'user-1'
const CV_ID = 'cv-1'

const baseCv = {
  id: CV_ID,
  userId: USER_ID,
  title: 'Mon CV',
  template: 'CLASSIC',
  status: 'DRAFT',
  customization: {},
  order: 0,
  createdAt: new Date('2026-01-01'),
  updatedAt: new Date('2026-01-01'),
  personalInfo: null,
  experiences: [],
  educations: [],
  skills: [],
  languages: [],
  certifications: [],
}

describe('CvService', () => {
  it('listCvs: returns paginated CV summaries', async () => {
    const { svc, prisma } = makeService()
    prisma.cv.findMany.mockResolvedValue([baseCv])
    prisma.cv.count.mockResolvedValue(1)
    prisma.$transaction.mockImplementation((ops: any[]) => Promise.all(ops))
    const result = await svc.listCvs(USER_ID, { page: 1, pageSize: 10 })
    expect(result.total).toBe(1)
    expect(result.data[0]?.id).toBe(CV_ID)
  })

  it('getCv: returns 404 for another user\'s CV', async () => {
    const { svc, prisma } = makeService()
    prisma.cv.findUnique.mockResolvedValue({ ...baseCv, userId: 'other' })
    await expect(svc.getCv(USER_ID, CV_ID)).rejects.toBeInstanceOf(NotFoundException)
  })

  it('getCv: returns 404 for a non-existent CV', async () => {
    const { svc, prisma } = makeService()
    prisma.cv.findUnique.mockResolvedValue(null)
    await expect(svc.getCv(USER_ID, CV_ID)).rejects.toBeInstanceOf(NotFoundException)
  })

  it('createCv: rejects when the user has reached the CV limit', async () => {
    const { svc, prisma } = makeService()
    prisma.cv.count.mockResolvedValue(20)
    await expect(svc.createCv(USER_ID, { title: 'New CV' })).rejects.toBeInstanceOf(ForbiddenException)
  })

  it('createCv: creates a CV with default template', async () => {
    const { svc, prisma } = makeService()
    prisma.cv.count.mockResolvedValue(0)
    prisma.cv.create.mockResolvedValue(baseCv)
    const result = await svc.createCv(USER_ID, { title: 'New CV' })
    expect(result.id).toBe(CV_ID)
  })

  it('deleteCv: 404 for another user\'s CV', async () => {
    const { svc, prisma } = makeService()
    prisma.cv.findUnique.mockResolvedValue({ userId: 'other' })
    await expect(svc.deleteCv(USER_ID, CV_ID)).rejects.toBeInstanceOf(NotFoundException)
  })

  it('deleteCv: deletes own CV', async () => {
    const { svc, prisma } = makeService()
    prisma.cv.findUnique.mockResolvedValue({ userId: USER_ID })
    prisma.cv.delete.mockResolvedValue(undefined)
    await svc.deleteCv(USER_ID, CV_ID)
    expect(prisma.cv.delete).toHaveBeenCalledWith({ where: { id: CV_ID } })
  })
})
