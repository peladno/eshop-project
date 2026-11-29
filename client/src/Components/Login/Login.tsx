import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../Shared/Button';
import { useAuthStore } from '../../Store/useAuthStore';
import { useCartStore } from '../../Store/useCartStore';
import { useNotificationStore } from '../../Store/useNotificationStore';

const loginSchema = z.object({
  username: z
    .string()
    .trim()
    .min(1, 'Enter your username')
    .max(20, 'Username must be 20 characters or fewer'),
  password: z.string().min(1, 'Enter your password'),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function Login() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const fetchCart = useCartStore((state) => state.fetchCart);
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
    },
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const loggedUser = await login(values);
      if (loggedUser?._id) {
        void fetchCart(loggedUser._id);
      }
      notifySuccess(`Welcome back, ${loggedUser.username}`);
      navigate('/');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 401) {
        notifyError('Incorrect username or password');
      } else {
        notifyError('Unable to sign in right now. Check server connection.');
      }
    }
  };

  return (
    <main className="mx-auto flex min-h-[calc(100vh-10rem)] w-full max-w-md flex-col justify-center px-4 py-12">
      <div className="rounded-md border border-hairline bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Sign in</h1>
        <p className="mt-1 text-sm text-muted">
          Access your shopping bag, orders, and support chat.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-4"
        >
          <div>
            <label
              htmlFor="login-username"
              className="block text-xs font-medium text-ink"
            >
              Username
            </label>
            <input
              id="login-username"
              type="text"
              autoComplete="username"
              {...register('username')}
              className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
            />
            {errors.username ? (
              <p className="mt-1 text-xs text-danger">
                {errors.username.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block text-xs font-medium text-ink"
            >
              Password
            </label>
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              {...register('password')}
              className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
            />
            {errors.password ? (
              <p className="mt-1 text-xs text-danger">
                {errors.password.message}
              </p>
            ) : null}
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            className="mt-2"
          >
            Sign in
          </Button>
        </form>

        <p className="mt-6 border-t border-hairline pt-4 text-center text-xs text-muted">
          New to KOVA?{' '}
          <Link to="/signup" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </main>
  );
}

export default Login;
