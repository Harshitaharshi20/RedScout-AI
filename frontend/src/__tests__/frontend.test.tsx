import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import LoginPage from '../app/(auth)/login/page';
import RegisterPage from '../app/(auth)/register/page';
import DashboardPage from '../app/dashboard/page';
import JobsListingPage from '../app/dashboard/jobs/page';
import CandidatesLibraryPage from '../app/dashboard/candidates/page';
import ResumesPage from '../app/dashboard/resumes/page';
import ResumeUploadPage from '../app/dashboard/resumes/upload/page';
import ErrorComponent from '../app/error';
import Loading from '../app/loading';
import { authApi, jobsApi, dashboardApi, candidatesApi, resumesApi } from '../lib/api-services';
import { useAuthStore } from '../stores/auth-store';
import { useNotificationStore } from '../stores/notification-store';

// Mock next/navigation
const mockPush = jest.fn();
jest.mock('next/navigation', () => ({
  useRouter: () => ({
    push: mockPush,
    replace: jest.fn(),
    refresh: jest.fn(),
  }),
  usePathname: () => '/dashboard',
  useSearchParams: () => new URLSearchParams(),
}));

// Mock next/link
jest.mock('next/link', () => {
  return ({ children, href }: { children: React.ReactNode; href: string }) => <a href={href}>{children}</a>;
});

// Mock dynamic import
jest.mock('next/dynamic', () => () => {
  return function DummyChart() {
    return <div data-testid="performance-chart">Performance Chart Mock</div>;
  };
});

// Mock api-services
jest.mock('../lib/api-services', () => ({
  authApi: {
    login: jest.fn(),
    register: jest.fn(),
    refresh: jest.fn(),
    me: jest.fn(),
  },
  jobsApi: {
    list: jest.fn(),
    get: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
  dashboardApi: {
    summary: jest.fn(),
  },
  candidatesApi: {
    list: jest.fn(),
    get: jest.fn(),
  },
  resumesApi: {
    upload: jest.fn(),
    list: jest.fn(),
    get: jest.fn(),
  },
}));

// Mock FileDropzone component to simplify upload triggering
jest.mock('../components/shared/file-dropzone', () => ({
  FileDropzone: function MockDropzone({ onFileSelect }: { onFileSelect: (file: File) => void }) {
    return (
      <button
        data-testid="file-dropzone-button"
        onClick={() => onFileSelect(new File(['foo'], 'AliceResume.pdf', { type: 'application/pdf' }))}
      >
        Mock Upload
      </button>
    );
  }
}));

// Mock StatusBadge and ScoreRing components to avoid subcomponent complexity
jest.mock('../components/shared/status-badge', () => ({
  StatusBadge: ({ status }: { status: string }) => <span data-testid="status-badge">{status}</span>,
}));
jest.mock('../components/shared/score-ring', () => ({
  ScoreRing: ({ score }: { score: number }) => <span data-testid="score-ring">{score}</span>,
}));

describe('Frontend Pages & Components Tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    useAuthStore.getState().clearAuth();
  });

  // 1. Login Page
  test('LoginPage renders form and handles login success', async () => {
    const mockAuthResponse = {
      data: {
        data: {
          user: { id: 'u1', first_name: 'John', last_name: 'Doe', email: 'j@test.com' },
          tokens: { access_token: 'access-jwt', refresh_token: 'refresh-jwt' }
        }
      }
    };
    (authApi.login as jest.Mock).mockResolvedValueOnce(mockAuthResponse);

    render(<LoginPage />);
    
    expect(screen.getByText('Welcome Back')).toBeInTheDocument();
    
    fireEvent.change(screen.getByPlaceholderText('name@company.com'), { target: { value: 'j@test.com' } });
    fireEvent.change(screen.getByPlaceholderText('••••••••'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(authApi.login).toHaveBeenCalledWith({ email: 'j@test.com', password: 'password123' });
      expect(useAuthStore.getState().isAuthenticated).toBe(true);
    });
  });

  // 2. Register Page
  test('RegisterPage renders form and handles signup success', async () => {
    const mockRegResponse = {
      data: {
        data: {
          user: { id: 'u2', first_name: 'Jane', last_name: 'Doe', email: 'jane@test.com' },
          tokens: { access_token: 'access-jwt2', refresh_token: 'refresh-jwt2' }
        }
      }
    };
    (authApi.register as jest.Mock).mockResolvedValueOnce(mockRegResponse);

    render(<RegisterPage />);

    expect(screen.getByText('Create Account')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('John Doe'), { target: { value: 'Jane Doe' } });
    fireEvent.change(screen.getByPlaceholderText('name@company.com'), { target: { value: 'jane@test.com' } });
    fireEvent.change(screen.getAllByPlaceholderText('••••••••')[0], { target: { value: 'password123' } });
    fireEvent.change(screen.getAllByPlaceholderText('••••••••')[1], { target: { value: 'password123' } });
    
    fireEvent.click(screen.getByRole('button', { name: 'Sign Up' }));

    await waitFor(() => {
      expect(authApi.register).toHaveBeenCalledWith({
        organization_name: "Jane's Organization",
        email: 'jane@test.com',
        password: 'password123',
        first_name: 'Jane',
        last_name: 'Doe'
      });
    });
  });

  // 3. Dashboard Page
  test('DashboardPage loads statistics and active jobs list', async () => {
    const mockSummary = {
      data: {
        data: {
          active_jobs_count: 5,
          total_candidates_count: 15,
          db_healthy: true,
          system_status: { gemini_connected: true, postgres_connected: true }
        }
      }
    };
    const mockJobsList = {
      data: {
        data: {
          items: [{ id: 'j1', title: 'React Expert', status: 'OPEN', created_at: new Date().toISOString() }],
          total: 1
        }
      }
    };
    (dashboardApi.summary as jest.Mock).mockResolvedValueOnce(mockSummary);
    (jobsApi.list as jest.Mock).mockResolvedValueOnce(mockJobsList);
    (candidatesApi.list as jest.Mock).mockResolvedValueOnce({ data: { data: { items: [], total: 0 } } });
    (resumesApi.list as jest.Mock).mockResolvedValueOnce({ data: { data: { items: [], total: 0 } } });

    render(<DashboardPage />);

    expect(screen.getByText('Loading Recruiter Telemetry...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.getByText('React Expert')).toBeInTheDocument();
      expect(screen.getAllByText('15')[0]).toBeInTheDocument(); // total candidates
    });
  });

  // 4. Jobs Listing Page
  test('JobsListingPage lists positions and allows deletion', async () => {
    const mockJobs = {
      data: {
        data: {
          items: [
            { id: 'j1', title: 'Rust Engineer', status: 'OPEN', created_at: new Date().toISOString() },
            { id: 'j2', title: 'FastAPI Dev', status: 'OPEN', created_at: new Date().toISOString() }
          ],
          total: 2
        }
      }
    };
    (jobsApi.list as jest.Mock).mockResolvedValueOnce(mockJobs);
    (jobsApi.delete as jest.Mock).mockResolvedValueOnce({ data: { deleted: true } });

    render(<JobsListingPage />);

    await waitFor(() => {
      expect(screen.getByText('Rust Engineer')).toBeInTheDocument();
      expect(screen.getByText('FastAPI Dev')).toBeInTheDocument();
    });

    // Delete FastAPI Dev
    const fastapiCard = screen.getByText('FastAPI Dev').closest('.rounded-2xl');
    const deleteBtn = fastapiCard!.querySelector('button.text-danger');
    fireEvent.click(deleteBtn!);

    await waitFor(() => {
      expect(jobsApi.delete).toHaveBeenCalledWith('j2');
    });
  });

  // 5. Candidates Library Page
  test('CandidatesLibraryPage loads candidates list and search works', async () => {
    const mockCandidates = {
      data: {
        data: {
          items: [
            { id: 'c1', name: 'Alice Smith', email: 'alice@test.com', structured_profile: { technical_skills: ['Python'], confidence_score: 0.95 } },
            { id: 'c2', name: 'Bob Johnson', email: 'bob@test.com', structured_profile: { technical_skills: ['JS'], confidence_score: 0.9 } }
          ],
          total: 2
        }
      }
    };
    (candidatesApi.list as jest.Mock).mockResolvedValueOnce(mockCandidates);

    render(<CandidatesLibraryPage />);

    await waitFor(() => {
      expect(screen.getByText('Alice Smith')).toBeInTheDocument();
      expect(screen.getByText('Bob Johnson')).toBeInTheDocument();
    });

    // Search for Alice
    fireEvent.change(screen.getByPlaceholderText('Search candidates...'), { target: { value: 'Alice' } });
    expect(screen.getByText('Alice Smith')).toBeInTheDocument();
    expect(screen.queryByText('Bob Johnson')).not.toBeInTheDocument();
  });

  // 6. Resumes Library Page
  test('ResumesPage lists uploaded resumes and search works', async () => {
    const mockResumes = {
      data: {
        data: {
          items: [
            { id: 'r1', original_filename: 'cv_alice.pdf', status: 'PROCESSED', created_at: new Date().toISOString() },
            { id: 'r2', original_filename: 'cv_bob.pdf', status: 'FAILED', created_at: new Date().toISOString() }
          ],
          total: 2
        }
      }
    };
    (resumesApi.list as jest.Mock).mockResolvedValueOnce(mockResumes);

    render(<ResumesPage />);

    await waitFor(() => {
      expect(screen.getByText('cv_alice.pdf')).toBeInTheDocument();
      expect(screen.getByText('cv_bob.pdf')).toBeInTheDocument();
    });

    // Search for Bob
    fireEvent.change(screen.getByPlaceholderText('Search filenames...'), { target: { value: 'cv_bob' } });
    expect(screen.getByText('cv_bob.pdf')).toBeInTheDocument();
    expect(screen.queryByText('cv_alice.pdf')).not.toBeInTheDocument();
  });

  // 7. Resume Upload Page
  test('ResumeUploadPage triggers file upload and redirects on success', async () => {
    const mockUploadResponse = {
      data: {
        data: { id: 'resume-id-123', original_filename: 'AliceResume.pdf' }
      }
    };
    (resumesApi.upload as jest.Mock).mockResolvedValueOnce(mockUploadResponse);

    render(<ResumeUploadPage />);

    expect(screen.getByText('Resume Intelligence Workspace')).toBeInTheDocument();

    // Click Mock Upload to trigger dropzone onFileSelect
    fireEvent.click(screen.getByTestId('file-dropzone-button'));

    await waitFor(() => {
      expect(resumesApi.upload).toHaveBeenCalled();
      expect(mockPush).toHaveBeenCalledWith('/dashboard/resumes/resume-id-123');
    });
  });

  // 8. Error Component
  test('Error component renders title and error details', () => {
    const mockReset = jest.fn();
    const mockError = new Error('Database integrity error');

    render(<ErrorComponent error={mockError} reset={mockReset} />);

    expect(screen.getByText('Workspace Exception')).toBeInTheDocument();
    expect(screen.getByText('Database integrity error')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Reload Segment' }));
    expect(mockReset).toHaveBeenCalled();
  });

  // 9. Loading Component
  test('Loading component renders core spinners', () => {
    render(<Loading />);
    expect(screen.getByText('Loading workspace resources...')).toBeInTheDocument();
  });
});
