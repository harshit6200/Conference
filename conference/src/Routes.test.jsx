import { render, screen } from '@testing-library/react';
import { useAuth } from './contexts/AuthContext';
import { MemoryRouter, useLocation, useNavigate } from 'react-router-dom';
import AppRoutes from './AppRoutes';
import { AuthContext } from './contexts/AuthContext';
import userEvent from '@testing-library/user-event';
import { vi } from 'vitest';
import React from 'react';

// Mock the useAuth hook for all tests in this file
vi.mock('./contexts/AuthContext', async () => {
  const actual = await vi.importActual('./contexts/AuthContext');
  return {
    ...actual,
    useAuth: vi.fn(),
  };
});

// Mock child components to isolate routing logic
const MockSignIn = () => <div>Sign In Page</div>;
vi.mock('./pages/signin', () => ({ default: MockSignIn }));

const MockMeetingRoomShortcut = () => <div>Meeting Room Shortcut Page</div>;
vi.mock('./pages/MeetingRoomShortcut', () => ({ default: MockMeetingRoomShortcut }));

vi.mock('./pages/dashboard', () => ({
  default: () => <div>Dashboard Page</div>,
}));

vi.mock('./pages/not-found', () => ({
  default: () => <div>404 - Page Not Found</div>,
}));

test('should redirect to sign-in for a protected route when not authenticated', () => {
  useAuth.mockReturnValue({ user: null, loading: false });

  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <AppRoutes />
    </MemoryRouter>
  );

  // User is not authenticated, so they should be redirected to the sign-in page.
  expect(screen.getByText('Sign In Page')).toBeInTheDocument();
  expect(screen.queryByText('Dashboard Page')).not.toBeInTheDocument();
});

it('should render the MeetingRoomShortcut component for an authenticated user', async () => {
  // Mock the useAuth hook to simulate an authenticated user
  useAuth.mockReturnValue({ user: { id: 'test-user' }, loading: false });

  render(
    <MemoryRouter initialEntries={['/MeetingRoomShortcut']}>
      <AppRoutes />
    </MemoryRouter>
  );

  // The user is authenticated, so the protected route should render the component.
  expect(await screen.findByText('Meeting Room Shortcut Page')).toBeInTheDocument();
});

it('should redirect to the originally requested protected route after login', async () => {
  // This is a more complex integration-style test that requires its own mocks.
  const user = userEvent.setup();

  // Custom mock components for this specific test's logic
  const CustomMockSignIn = () => {
    const { login } = useAuth();
    const location = useLocation();
    const navigate = useNavigate();

    const handleLogin = () => {
      // Simulate a login action
      login({ id: 'user1', email: 'test@example.com' });
      // Redirect to the 'from' location stored by the ProtectedRoute
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    };

    return (
      <div>
        <h1>Sign In Page</h1>
        <button onClick={handleLogin}>Log In</button>
      </div>
    );
  };

  // We need to re-mock the sign-in page specifically for this test
  vi.mock('./pages/signin', () => ({ default: CustomMockSignIn }));

  let userState = null;

  const TestAuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = React.useState(userState);

    const login = (user) => {
      setCurrentUser(user);
      userState = user; // Keep external state in sync if needed
    };

    const value = { user: currentUser, login };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
  };

  const { getByText, queryByText } = render(
    <TestAuthProvider>
      <MemoryRouter initialEntries={['/MeetingRoomShortcut']}>
        <AppRoutes />
      </MemoryRouter>
    </TestAuthProvider>
  );

  // 1. Initially, user is not logged in and should be on the sign-in page.
  expect(getByText('Sign In Page')).toBeInTheDocument();
  expect(queryByText('Meeting Room Shortcut Page')).not.toBeInTheDocument();

  // 2. User clicks the "Log In" button.
  const loginButton = getByText('Log In');
  await user.click(loginButton);

  // 3. After logging in, the user should be redirected to the originally requested route.
  expect(getByText('Meeting Room Shortcut Page')).toBeInTheDocument();
  expect(queryByText('Sign In Page')).not.toBeInTheDocument();
});
