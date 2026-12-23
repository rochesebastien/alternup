import { AttendanceStatus } from '@prisma/client'
import { prisma } from '~/server/utils/prisma'
import { requireSelfTutor } from '~/server/utils/require-self-tutor'

export default defineEventHandler(async (event) => {
  const tutor = await requireSelfTutor(event)

  const relations = await prisma.tutorStudent.findMany({
    where: { tutorId: tutor.id },
    orderBy: { addedAt: 'desc' },
    include: {
      student: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          role: true,
          createdAt: true
        }
      }
    }
  })

  // Repères de suivi affichés sur chaque cellule : même calcul que la fiche
  // (`server/api/users/[id]/overview.get.ts`).
  const studentIds = relations.map((r) => r.studentId)
  const [notes, attendances] = await Promise.all([
    prisma.courseNote.findMany({
      where: { grade: { not: null }, assignment: { studentId: { in: studentIds } } },
      select: { grade: true, assignment: { select: { studentId: true } } }
    }),
    prisma.attendance.findMany({
      where: { event: { studentId: { in: studentIds } } },
      select: { status: true, event: { select: { studentId: true } } }
    })
  ])

  return relations.map((r) => {
    const grades = notes.filter((n) => n.assignment.studentId === r.studentId).map((n) => Number(n.grade))
    const statuses = attendances.filter((a) => a.event.studentId === r.studentId).map((a) => a.status)
    const present = statuses.filter(
      (s) => s === AttendanceStatus.present || s === AttendanceStatus.retard
    ).length
    return {
      ...r.student,
      addedAt: r.addedAt,
      avgGrade: grades.length ? Math.round((grades.reduce((a, b) => a + b, 0) / grades.length) * 10) / 10 : null,
      attendanceRate: statuses.length ? Math.round((present / statuses.length) * 100) : null
    }
  })
})
