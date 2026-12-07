import { test, expect } from '@playwright/test'

const mockResponse = (data) => ({
  status: 200,
  contentType: 'application/json',
  body: JSON.stringify({
    success: true,
    data,
  }),
})

const learner = {
  id: 'learner-test-001',
  name: 'Test Learner',
  email: 'learner@example.com',
  role: 'learner',
}

test.describe('SkillsBridge browser tests', () => {
  test('landing page displays the main content', async ({ page }) => {
    await page.goto('/')

    await expect(
      page.getByRole('heading', {
        name: /turn your skills into opportunity/i,
      }),
    ).toBeVisible()

    await expect(
      page.getByRole('link', { name: /get started/i }),
    ).toBeVisible()

    await expect(
      page.getByRole('link', { name: /explore opportunities/i }),
    ).toBeVisible()
  })

  test('visitor can navigate to registration', async ({ page }) => {
    await page.goto('/')

    await page.getByRole('link', { name: /join skillbridge/i }).click()

    await expect(page).toHaveURL(/\/register$/)

    await expect(
      page.getByRole('heading', { name: /create your account/i }),
    ).toBeVisible()

    await expect(page.getByLabel('Full name')).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()
    await expect(page.getByLabel('Account type')).toBeVisible()
  })

  test('registration form validates required fields', async ({ page }) => {
    await page.goto('/register')

    await page.getByRole('button', { name: /create account/i }).click()

    await expect(page.getByLabel('Full name')).toBeVisible()
    await expect(page.getByLabel('Email')).toBeVisible()
    await expect(page.getByLabel('Password')).toBeVisible()

    const nameInput = page.getByLabel('Full name')

    await expect(nameInput).toHaveAttribute('required', '')
  })

  test('visitor is redirected to login when opening a protected learner page', async ({ page }) => {
    await page.goto('/learner/dashboard')

    await expect(page).toHaveURL(/\/login$/)

    await expect(
      page.getByRole('heading', { name: /sign in to skillbridge/i }),
    ).toBeVisible()
  })

  test('learner can log in and reach the learner dashboard', async ({ page }) => {
    await page.route('**/auth/login', async (route) => {
      await route.fulfill(
        mockResponse({
          token: 'mock-learner-token',
          user: learner,
        }),
      )
    })

    await page.goto('/login')

    await page.getByLabel('Email').fill(learner.email)
    await page.getByLabel('Password').fill('TestPassword123!')

    await page.getByRole('button', { name: /^log in$/i }).click()

    await expect(page).toHaveURL(/\/learner\/dashboard$/)
  })

  test('learner cannot access the employer dashboard', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('skillbridge_token', 'mock-learner-token')
    })

    await page.route('**/auth/me', async (route) => {
      await route.fulfill(
        mockResponse({ user: learner }),
      )
    })

    await page.goto('/employer/dashboard')

    await expect(page).toHaveURL(/\/learner\/dashboard$/)
  })

  test.skip('authenticated learner can log out', async ({ page }) => {
    await page.addInitScript(() => {
      sessionStorage.setItem('skillbridge_token', 'mock-learner-token')
    })

    await page.route('**/auth/me', async (route) => {
      await route.fulfill(
        mockResponse({ user: learner }),
      )
    })

    await page.goto('/learner/dashboard')

    await page.getByRole('button', { name: /log out/i }).click()

    await expect(page).toHaveURL('/')

    const token = await page.evaluate(() =>
      sessionStorage.getItem('skillbridge_token'),
    )

    expect(token).toBeNull()
  })
})

const employer = {
  id: 'employer-test-001',
  name: 'Test Employer',
  email: 'employer@example.com',
  role: 'employer',
}

test('employer can publish an opportunity', async ({ page }) => {
  const publishedOpportunity = {
    _id: 'opportunity-test-001',
    title: 'Frontend Developer Internship',
    description: 'A practical internship for developers building their frontend skills.',
    category: 'Technology',
    location: 'Nairobi',
    type: 'internship',
    applicationDeadline: '2027-12-31T23:59:00.000Z',
    requirements: ['HTML', 'CSS', 'React'],
    status: 'published',
  }

  let createdPayload
  let opportunityCreated = false

  await page.addInitScript(() => {
    sessionStorage.setItem('skillbridge_token', 'mock-employer-token')
  })

  await page.route('**/auth/me', async route => {
    await route.fulfill(mockResponse({ user: employer }))
  })

  await page.route('**/profiles/employers/me', async route => {
    await route.fulfill(
      mockResponse({
        profile: {
          organization: {
            _id: 'organization-test-001',
            name: 'Test Organization',
          },
        },
      }),
    )
  })

  await page.route('**/opportunities/me', async route => {
    await route.fulfill(
      mockResponse({
        opportunities: opportunityCreated ? [publishedOpportunity] : [],
      }),
    )
  })

  await page.route('**/api/opportunities', async route => {
    if (route.request().method() !== 'POST') {
      return route.continue()
    }

    createdPayload = route.request().postDataJSON()
    opportunityCreated = true

    await route.fulfill(
      mockResponse({ opportunity: publishedOpportunity }),
    )
  })

  await page.goto('/employer/dashboard')

  await expect(
    page.getByRole('heading', { name: 'Employer dashboard' }),
  ).toBeVisible()

  const opportunityForm = page.locator('form').filter({ hasText: 'Create an opportunity' })

  await opportunityForm.getByLabel('Title').fill(publishedOpportunity.title)
  await opportunityForm.getByLabel('Description').fill(publishedOpportunity.description)
  await opportunityForm.getByLabel('Category').fill(publishedOpportunity.category)
  await opportunityForm.getByLabel('Location').fill(publishedOpportunity.location)
  await opportunityForm.getByLabel('Type').selectOption('internship')
  await opportunityForm.getByLabel('Application deadline').fill('2027-12-31T23:59')
  await opportunityForm.getByLabel('Requirements').fill('HTML, CSS, React')
  await opportunityForm.getByLabel('Status').selectOption('published')

  await page.getByRole('button', { name: 'Create opportunity' }).click()

  await expect(page.getByRole('status')).toContainText('Opportunity created.')
  await expect(
    page.getByRole('heading', { name: publishedOpportunity.title }),
  ).toBeVisible()

  expect(createdPayload).toMatchObject({
    title: publishedOpportunity.title,
    status: 'published',
    requirements: ['HTML', 'CSS', 'React'],
  })
})

test('learner can submit an opportunity application', async ({ page }) => {
  const application = {
    _id: 'application-test-001',
    status: 'Submitted',
    coverLetter: 'I am interested in this opportunity and eager to contribute.',
    opportunity: {
      title: 'Frontend Developer Internship',
      location: 'Nairobi',
      organization: { name: 'Test Organization' },
    },
  }

  let applicationSubmitted = false
  let submittedPayload

  await page.addInitScript(() => {
    sessionStorage.setItem('skillbridge_token', 'mock-learner-token')
  })

  await page.route('**/auth/me', async route => {
    await route.fulfill(mockResponse({ user: learner }))
  })

  await page.route('**/applications/me', async route => {
    await route.fulfill(
      mockResponse({
        applications: applicationSubmitted ? [application] : [],
      }),
    )
  })

  await page.route('**/applications', async route => {
    if (route.request().method() !== 'POST') {
      return route.continue()
    }

    submittedPayload = route.request().postDataJSON()
    applicationSubmitted = true

    await route.fulfill(mockResponse({ application }))
  })

  await page.goto('/learner/applications')

  await expect(
    page.getByRole('heading', { name: 'Applications' }),
  ).toBeVisible()

  await page.getByLabel('Opportunity ID').fill('opportunity-test-001')
  await page.getByLabel('Cover letter').fill(application.coverLetter)

  await page.getByRole('button', { name: 'Submit application' }).click()

  await expect(
    page.getByRole('heading', { name: 'Frontend Developer Internship' }),
  ).toBeVisible()

  expect(submittedPayload).toMatchObject({
    opportunityId: 'opportunity-test-001',
    coverLetter: application.coverLetter,
  })
})

// Mentor test data
const mentorProfile = {
  _id: 'mentor-test-001',
  user: {
    name: 'Test Mentor',
    headline: 'Senior Software Developer',
    location: 'Nairobi',
  },
  bio: 'I help aspiring developers build practical software development skills.',
  expertise: ['React', 'JavaScript', 'Career Development'],
  availability: 'Weekdays',
}

const pendingMentorshipRequest = {
  _id: 'request-test-001',
  status: 'pending',
  message: 'I would appreciate guidance as I grow as a developer.',
  goals: ['Build a portfolio', 'Prepare for interviews'],
  learner: { name: 'Test Learner' },
  mentor: { name: 'Test Mentor' },
}

const opportunity = {
  _id: 'opportunity-test-001',
  title: 'Frontend Developer Internship',
  description: 'An opportunity to gain practical frontend development experience.',
  category: 'Technology',
  location: 'Nairobi',
  type: 'internship',
  applicationDeadline: '2027-12-31T23:59:00.000Z',
  requirements: ['HTML', 'CSS', 'React'],
  organization: { name: 'Test Organization' },
}

// 1. Learner can discover mentors and view a mentor profile
test('learner can discover mentors and view a mentor profile', async ({ page }) => {
  await page.route('**/api/profiles/mentors**', async route => {
    await route.fulfill(mockResponse({ mentors: [mentorProfile] }))
  })

  await page.route('**/api/profiles/mentors/mentor-test-001**', async route => {
    await route.fulfill(mockResponse({ profile: mentorProfile }))
  })

  await page.goto('/mentors')

  await expect(
    page.getByRole('heading', { name: 'Find a mentor' }),
  ).toBeVisible()

  await expect(page.getByText('Test Mentor')).toBeVisible()

  await page.getByRole('button', { name: 'View profile' }).click()

  await expect(
    page.getByRole('heading', { name: 'Test Mentor' }),
  ).toBeVisible()

  await expect(
    page.getByText('Senior Software Developer'),
  ).toBeVisible()
})

// 2. Learner can send a mentorship request
test('learner can send a mentorship request', async ({ page }) => {
  let submittedPayload

  await page.addInitScript(() => {
    sessionStorage.setItem('skillbridge_token', 'mock-learner-token')
  })

  await page.route('**/auth/me', async route => {
    await route.fulfill(mockResponse({ user: learner }))
  })

  await page.route('**/api/profiles/mentors/mentor-test-001**', async route => {
    await route.fulfill(mockResponse({ profile: mentorProfile }))
  })

  await page.route('**/mentorships/requests', async route => {
    if (route.request().method() !== 'POST') {
      return route.continue()
    }

    submittedPayload = route.request().postDataJSON()

    await route.fulfill(
      mockResponse({
        request: {
          ...pendingMentorshipRequest,
          status: 'pending',
        },
      }),
    )
  })

  await page.goto('/mentors/mentor-test-001')

  await expect(
    page.getByRole('heading', { name: 'Test Mentor' }),
  ).toBeVisible()

  await page.getByLabel('Your introduction').fill(
    'I am building my software development career and would appreciate your guidance.',
  )

  await page.getByLabel(/Goals/).fill(
    'Build a portfolio, Prepare for interviews',
  )

  await page.getByRole('button', { name: 'Request mentorship' }).click()

  await expect(page.getByRole('status')).toContainText('Request sent.')

  expect(submittedPayload).toMatchObject({
    mentorProfileId: 'mentor-test-001',
    goals: ['Build a portfolio', 'Prepare for interviews'],
  })
})

// 3. Mentor can accept a mentorship request
test('mentor can accept a mentorship request', async ({ page }) => {
  const mentor = {
    id: 'mentor-user-001',
    name: 'Test Mentor',
    email: 'mentor@example.com',
    role: 'mentor',
  }

  let requestStatus = 'pending'
  let submittedStatus

  await page.addInitScript(() => {
    sessionStorage.setItem('skillbridge_token', 'mock-mentor-token')
  })

  await page.route('**/auth/me', async route => {
    await route.fulfill(mockResponse({ user: mentor }))
  })

  await page.route('**/mentorships/requests', async route => {
    await route.fulfill(
      mockResponse({
        requests: [{
          ...pendingMentorshipRequest,
          status: requestStatus,
        }],
      }),
    )
  })

  await page.route('**/mentorships/sessions', async route => {
    await route.fulfill(mockResponse({ sessions: [] }))
  })

  await page.route('**/mentorships/requests/request-test-001/respond', async route => {
    submittedStatus = route.request().postDataJSON().status
    requestStatus = submittedStatus

    await route.fulfill(
      mockResponse({
        request: {
          ...pendingMentorshipRequest,
          status: requestStatus,
        },
      }),
    )
  })

  await page.goto('/mentor/mentorships')

  await expect(
    page.getByRole('heading', { name: 'Your mentorships' }),
  ).toBeVisible()

  await expect(page.getByText('I would appreciate guidance as I grow as a developer.')).toBeVisible()

  await page.getByRole('button', { name: 'Accept' }).click()

  await expect(page.getByText('accepted')).toBeVisible()

  expect(submittedStatus).toBe('accepted')
})

// 4. Mentor can schedule a session after accepting a request
test('mentor can schedule a mentorship session', async ({ page }) => {
  const mentor = {
    id: 'mentor-user-001',
    name: 'Test Mentor',
    email: 'mentor@example.com',
    role: 'mentor',
  }

  const acceptedRequest = {
    ...pendingMentorshipRequest,
    status: 'accepted',
  }

  const scheduledSession = {
    _id: 'session-test-001',
    scheduledAt: '2027-01-15T10:00:00.000Z',
    durationMinutes: 60,
    meetingLink: 'https://meet.example.com/skillsbridge',
    notes: 'Discuss portfolio development',
  }

  let submittedSession

  await page.addInitScript(() => {
    sessionStorage.setItem('skillbridge_token', 'mock-mentor-token')
  })

  await page.route('**/auth/me', async route => {
    await route.fulfill(mockResponse({ user: mentor }))
  })

  await page.route('**/mentorships/requests', async route => {
    await route.fulfill(
      mockResponse({ requests: [acceptedRequest] }),
    )
  })

  await page.route('**/mentorships/sessions', async route => {
    await route.fulfill(
      mockResponse({
        sessions: submittedSession ? [scheduledSession] : [],
      }),
    )
  })

  await page.route('**/mentorships/requests/request-test-001/sessions', async route => {
    submittedSession = route.request().postDataJSON()

    await route.fulfill(
      mockResponse({ session: scheduledSession }),
    )
  })

  await page.goto('/mentor/mentorships')

  await expect(
    page.getByRole('heading', { name: 'Your mentorships' }),
  ).toBeVisible()

  await page.getByLabel('Session time').fill('2027-01-15T10:00')
  await page.getByLabel('Minutes').fill('60')
  await page.getByLabel('Meeting link').fill(scheduledSession.meetingLink)
  await page.getByLabel('Notes').fill(scheduledSession.notes)

  await page.getByRole('button', { name: 'Schedule session' }).click()

  await expect(
    page.getByText('Discuss portfolio development'),
  ).toBeVisible()

  expect(submittedSession).toMatchObject({
    durationMinutes: 60,
    meetingLink: scheduledSession.meetingLink,
    notes: scheduledSession.notes,
  })
})

// 5. Learner can cancel a pending mentorship request
test('learner can cancel a pending mentorship request', async ({ page }) => {
  let requestStatus = 'pending'

  await page.addInitScript(() => {
    sessionStorage.setItem('skillbridge_token', 'mock-learner-token')
  })

  await page.route('**/auth/me', async route => {
    await route.fulfill(mockResponse({ user: learner }))
  })

  await page.route('**/mentorships/requests', async route => {
    await route.fulfill(
      mockResponse({
        requests: [{
          ...pendingMentorshipRequest,
          status: requestStatus,
        }],
      }),
    )
  })

  await page.route('**/mentorships/sessions', async route => {
    await route.fulfill(mockResponse({ sessions: [] }))
  })

  await page.route('**/mentorships/requests/request-test-001/cancel', async route => {
    requestStatus = 'cancelled'

    await route.fulfill(
      mockResponse({
        request: {
          ...pendingMentorshipRequest,
          status: requestStatus,
        },
      }),
    )
  })

  await page.goto('/learner/mentorships')

  await expect(
    page.getByRole('heading', { name: 'Your mentorships' }),
  ).toBeVisible()

  await page.getByRole('button', { name: 'Cancel request' }).click()

  await expect(page.getByText('cancelled')).toBeVisible()

  await expect(
    page.getByRole('button', { name: 'Cancel request' }),
  ).toHaveCount(0)
})

// 6. Visitor can browse opportunities and view opportunity details
test('visitor can browse opportunities and view opportunity details', async ({ page }) => {
  await page.route('**/api/opportunities**', async route => {
    await route.fulfill(
      mockResponse({ opportunities: [opportunity] }),
    )
  })

  await page.route('**/api/opportunities/opportunity-test-001**', async route => {
    await route.fulfill(
      mockResponse({ opportunity }),
    )
  })

  await page.goto('/opportunities')

  await expect(
    page.getByRole('heading', { name: 'Explore opportunities' }),
  ).toBeVisible()

  await expect(
    page.getByRole('heading', { name: opportunity.title }),
  ).toBeVisible()

  await page.getByRole('link', { name: 'View details' }).click()

  await expect(
    page.getByRole('heading', { name: opportunity.title }),
  ).toBeVisible()

  await expect(page.getByText('HTML')).toBeVisible()
  await expect(page.getByText('React')).toBeVisible()
})
