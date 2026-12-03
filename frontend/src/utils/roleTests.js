export const getRoleBasedChallenge = (job) => {
  if (job?.challenge?.enabled && Array.isArray(job.challenge.questions) && job.challenge.questions.length > 0) {
    return job.challenge;
  }

  const roleText = `${job?.role || ''} ${job?.title || ''} ${(job?.skills || []).join(' ')}`.toLowerCase();

  if (roleText.includes('frontend') || roleText.includes('react') || roleText.includes('ui')) {
    return {
      enabled: true,
      title: `${job?.role || job?.title || 'Frontend'} Skill Test`,
      timeLimitMinutes: 10,
      passPercentage: 60,
      questions: [
        {
          id: 'fe-1',
          question: 'Which React hook is best suited for running side effects like API calls after render?',
          options: ['useMemo', 'useEffect', 'useRef', 'useCallback'],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'fe-2',
          question: 'What is the purpose of the "key" prop when rendering lists in React?',
          options: [
            'To style list items automatically',
            'To help React identify which items changed, were added, or removed',
            'To encrypt component props',
            'To sort the array in ascending order',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'fe-3',
          question: 'Which CSS layout model is one-dimensional (row OR column)?',
          options: ['CSS Grid', 'Flexbox', 'Float', 'Position Absolute'],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'fe-4',
          question: 'How do you prevent a form submit from reloading the browser page in React?',
          options: ['event.stop()', 'event.preventDefault()', 'return null', 'window.pause()'],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'fe-5',
          question: 'Which HTTP status code indicates a resource was successfully created?',
          options: ['200 OK', '201 Created', '304 Not Modified', '400 Bad Request'],
          correctOption: 1,
          points: 20,
        },
      ],
    };
  }

  if (roleText.includes('backend') || roleText.includes('node') || roleText.includes('api') || roleText.includes('express')) {
    return {
      enabled: true,
      title: `${job?.role || job?.title || 'Backend'} Skill Test`,
      timeLimitMinutes: 10,
      passPercentage: 60,
      questions: [
        {
          id: 'be-1',
          question: 'Which HTTP status code should be returned when a user tries to access a resource they do not own (IDOR protection)?',
          options: ['200 OK', '401 Unauthorized', '403 Forbidden', '500 Internal Server Error'],
          correctOption: 2,
          points: 20,
        },
        {
          id: 'be-2',
          question: 'What is the main benefit of using Redis caching with a Cache-Aside strategy?',
          options: [
            'Replaces the primary database permanently',
            'Reduces database load and speeds up repeated read queries',
            'Compresses frontend CSS files',
            'Automatically creates database schemas',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'be-3',
          question: 'In Express.js, what does calling next(err) do?',
          options: [
            'Restarts the server',
            'Skips normal routes and passes control to the error-handling middleware',
            'Closes the MongoDB connection',
            'Sends a 200 OK response',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'be-4',
          question: 'Which MongoDB index prevents duplicate applications from the same candidate for the same job?',
          options: [
            'Text index on description',
            'Unique compound index on { jobId: 1, candidateId: 1 }',
            'TTL index on createdAt',
            'Wildcard index',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'be-5',
          question: 'Why are passwords hashed with bcrypt before saving to the database?',
          options: [
            'To make login queries faster',
            'To ensure plaintext passwords are never stored even if the database is leaked',
            'To reduce JSON payload size',
            'To enable JWT expiration',
          ],
          correctOption: 1,
          points: 20,
        },
      ],
    };
  }

  if (roleText.includes('devops') || roleText.includes('cloud') || roleText.includes('docker')) {
    return {
      enabled: true,
      title: `${job?.role || job?.title || 'DevOps'} Skill Test`,
      timeLimitMinutes: 10,
      passPercentage: 60,
      questions: [
        {
          id: 'do-1',
          question: 'What is the main advantage of a multi-stage Dockerfile build?',
          options: [
            'Runs multiple databases in one container',
            'Keeps the final production image small by excluding build tools and dev dependencies',
            'Disables container networking',
            'Skips npm install',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'do-2',
          question: 'In Docker Compose, how do containers on the same network communicate?',
          options: [
            'Using localhost for every container',
            'Using the service name as the hostname (e.g., mongodb, redis)',
            'Only via public IP addresses',
            'Through shared browser cookies',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'do-3',
          question: 'What does a CI/CD pipeline in GitHub Actions typically automate?',
          options: [
            'Manual code formatting on laptops',
            'Running automated tests, building artifacts, and deploying on code push',
            'Designing UI mockups',
            'Writing SQL queries manually',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'do-4',
          question: 'Why should secrets like JWT_SECRET be stored in environment variables rather than committed to Git?',
          options: [
            'Git does not support text files',
            'To prevent credential leaks and allow different configs per environment',
            'To make Docker images larger',
            'To disable HTTPS',
          ],
          correctOption: 1,
          points: 20,
        },
        {
          id: 'do-5',
          question: 'What is the role of an API Gateway in microservices?',
          options: [
            'Single entry point for routing, request IDs, logging, and rate limiting',
            'Replaces React components',
            'Stores user uploaded PDFs',
            'Compiles CSS',
          ],
          correctOption: 0,
          points: 20,
        },
      ],
    };
  }

  return {
    enabled: true,
    title: `${job?.role || job?.title || 'Role'} Skill Test`,
    timeLimitMinutes: 10,
    passPercentage: 60,
    questions: [
      {
        id: 'gen-1',
        question: `For a ${job?.role || 'Software'} role, what is the best way to handle errors in async API calls?`,
        options: [
          'Ignore errors silently',
          'Use try/catch blocks and return clear error messages/status codes',
          'Reload the page on every request',
          'Hardcode mock data in production',
        ],
        correctOption: 1,
        points: 20,
      },
      {
        id: 'gen-2',
        question: 'Which Git workflow helps teams review code safely before merging into main?',
        options: [
          'Pushing directly to main without testing',
          'Feature branches with Pull Requests and automated CI checks',
          'Sharing ZIP files over email',
          'Deleting commit history daily',
        ],
        correctOption: 1,
        points: 20,
      },
      {
        id: 'gen-3',
        question: 'What does REST API idempotency mean for a PUT or DELETE request?',
        options: [
          'Calling it multiple times produces the same final state without unintended duplicates',
          'It only works once per day',
          'It requires no authentication',
          'It always returns HTML',
        ],
        correctOption: 0,
        points: 20,
      },
      {
        id: 'gen-4',
        question: 'Why is input validation important on both frontend and backend?',
        options: [
          'Frontend validation improves UX; backend validation guarantees security and data integrity',
          'Only frontend validation is needed',
          'To slow down form submission',
          'To avoid using a database',
        ],
        correctOption: 0,
        points: 20,
      },
      {
        id: 'gen-5',
        question: `Which of these skills is listed for this ${job?.role || 'opening'}?`,
        options: [
          job?.skills?.[0] || 'Problem Solving',
          'COBOL Punchcards',
          'Fax Machine Repair',
          'None of the above',
        ],
        correctOption: 0,
        points: 20,
      },
    ],
  };
};
