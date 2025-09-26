// Datos de demostración para el modo demo
export const demoCourses = [
  {
    id: "demo-course-1",
    name: "Desarrollo Web Frontend",
    section: "Grupo A",
    cohort: {
      id: "demo-cohort-1",
      name: "Cohorte 2024-1"
    },
    _count: {
      enrollments: 25,
      assignments: 8
    },
    assignments: [
      {
        id: "demo-assignment-1",
        title: "Proyecto React - Landing Page",
        dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000) // En 5 días
      },
      {
        id: "demo-assignment-2", 
        title: "Ejercicios CSS Grid",
        dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000) // En 2 días
      }
    ]
  },
  {
    id: "demo-course-2",
    name: "JavaScript Avanzado",
    section: "Grupo B", 
    cohort: {
      id: "demo-cohort-1",
      name: "Cohorte 2024-1"
    },
    _count: {
      enrollments: 22,
      assignments: 6
    },
    assignments: [
      {
        id: "demo-assignment-3",
        title: "API REST con Node.js",
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // En 7 días
      }
    ]
  },
  {
    id: "demo-course-3",
    name: "Base de Datos",
    section: "Grupo A",
    cohort: {
      id: "demo-cohort-2", 
      name: "Cohorte 2024-2"
    },
    _count: {
      enrollments: 18,
      assignments: 4
    },
    assignments: [
      {
        id: "demo-assignment-4",
        title: "Diseño de Schema SQL",
        dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000) // Hace 1 día (vencida)
      }
    ]
  }
]

export const demoAssignments = [
  {
    id: "demo-assignment-1",
    title: "Proyecto React - Landing Page",
    dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    alternateLink: "https://classroom.google.com/c/demo1",
    course: {
      id: "demo-course-1",
      name: "Desarrollo Web Frontend",
      section: "Grupo A",
      cohort: {
        id: "demo-cohort-1",
        name: "Cohorte 2024-1"
      }
    },
    submissions: [
      {
        id: "demo-sub-1",
        state: "TURNED_IN",
        late: false,
        user: { email: "estudiante1@demo.com" }
      },
      {
        id: "demo-sub-2", 
        state: "TURNED_IN",
        late: false,
        user: { email: "estudiante2@demo.com" }
      },
      {
        id: "demo-sub-3",
        state: "LATE",
        late: true,
        user: { email: "estudiante3@demo.com" }
      }
    ]
  },
  {
    id: "demo-assignment-2",
    title: "Ejercicios CSS Grid",
    dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    alternateLink: "https://classroom.google.com/c/demo2",
    course: {
      id: "demo-course-1",
      name: "Desarrollo Web Frontend", 
      section: "Grupo A",
      cohort: {
        id: "demo-cohort-1",
        name: "Cohorte 2024-1"
      }
    },
    submissions: [
      {
        id: "demo-sub-4",
        state: "TURNED_IN",
        late: false,
        user: { email: "estudiante1@demo.com" }
      },
      {
        id: "demo-sub-5",
        state: "MISSING",
        late: false,
        user: { email: "estudiante2@demo.com" }
      }
    ]
  },
  {
    id: "demo-assignment-3",
    title: "API REST con Node.js",
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    alternateLink: "https://classroom.google.com/c/demo3",
    course: {
      id: "demo-course-2",
      name: "JavaScript Avanzado",
      section: "Grupo B",
      cohort: {
        id: "demo-cohort-1", 
        name: "Cohorte 2024-1"
      }
    },
    submissions: [
      {
        id: "demo-sub-6",
        state: "TURNED_IN",
        late: false,
        user: { email: "estudiante1@demo.com" }
      }
    ]
  },
  {
    id: "demo-assignment-4",
    title: "Diseño de Schema SQL",
    dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    alternateLink: "https://classroom.google.com/c/demo4",
    course: {
      id: "demo-course-3",
      name: "Base de Datos",
      section: "Grupo A", 
      cohort: {
        id: "demo-cohort-2",
        name: "Cohorte 2024-2"
      }
    },
    submissions: [
      {
        id: "demo-sub-7",
        state: "LATE",
        late: true,
        user: { email: "estudiante2@demo.com" }
      },
      {
        id: "demo-sub-8",
        state: "MISSING",
        late: false,
        user: { email: "estudiante3@demo.com" }
      }
    ]
  },
  {
    id: "demo-assignment-5",
    title: "Componentes React Avanzados",
    dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
    alternateLink: "https://classroom.google.com/c/demo5",
    course: {
      id: "demo-course-1",
      name: "Desarrollo Web Frontend",
      section: "Grupo A",
      cohort: {
        id: "demo-cohort-1",
        name: "Cohorte 2024-1"
      }
    },
    submissions: [
      {
        id: "demo-sub-9",
        state: "TURNED_IN", 
        late: false,
        user: { email: "estudiante1@demo.com" }
      },
      {
        id: "demo-sub-10",
        state: "TURNED_IN",
        late: false,
        user: { email: "estudiante4@demo.com" }
      }
    ]
  }
]

export const demoCohorts = [
  {
    id: "demo-cohort-1",
    name: "Cohorte 2024-1",
    courses: [
      {
        id: "demo-course-1",
        name: "Desarrollo Web Frontend",
        _count: { enrollments: 25, assignments: 8 }
      },
      {
        id: "demo-course-2", 
        name: "JavaScript Avanzado",
        _count: { enrollments: 22, assignments: 6 }
      }
    ]
  },
  {
    id: "demo-cohort-2",
    name: "Cohorte 2024-2", 
    courses: [
      {
        id: "demo-course-3",
        name: "Base de Datos",
        _count: { enrollments: 18, assignments: 4 }
      }
    ]
  }
]

export const demoUsers = {
  student: {
    id: "demo-student-1",
    name: "Ana García",
    email: "estudiante1@demo.com",
    role: "STUDENT",
    availableRoles: ["STUDENT"]
  },
  teacher: {
    id: "demo-teacher-1", 
    name: "Prof. Carlos Mendez",
    email: "profesor1@demo.com",
    role: "TEACHER",
    availableRoles: ["TEACHER"]
  },
  coordinator: {
    id: "demo-coordinator-1",
    name: "Dra. María López",
    email: "coordinador1@demo.com", 
    role: "COORDINATOR",
    availableRoles: ["COORDINATOR"]
  }
}
