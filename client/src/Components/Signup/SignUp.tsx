import axios from 'axios';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../../Shared/Button';
import ApiServices from '../../Services/ApiServices';
import { useNotificationStore } from '../../Store/useNotificationStore';

const safeBackendText = /^[a-zA-Z0-9ÑñÁáÉéÍíÓóÚú -:/\s]+$/;

const signupSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(1, 'Enter a username')
      .max(15, 'Username must be 15 characters or fewer'),
    name: z
      .string()
      .trim()
      .min(1, 'Enter your full name')
      .regex(safeBackendText, 'Use letters, numbers, and spaces only'),
    email: z.string().trim().email('Enter a valid email address'),
    phone: z
      .string()
      .trim()
      .regex(/^\+?[0-9]{8,15}$/, 'Enter a valid phone number (e.g. +56912345678)'),
    address: z
      .string()
      .trim()
      .min(3, 'Enter your delivery address')
      .regex(safeBackendText, 'Use letters, numbers, and spaces only'),
    photo: z
      .string()
      .trim()
      .optional()
      .refine(
        (val) => !val || /^https?:\/\//.test(val),
        'Avatar URL must start with http:// or https://'
      ),
    password: z
      .string()
      .min(8, 'Use at least 8 characters')
      .regex(/[A-Z]/, 'Include at least one uppercase letter')
      .regex(/[a-z]/, 'Include at least one lowercase letter')
      .regex(/[0-9]/, 'Include at least one number')
      .regex(/[^A-Za-z0-9]/, 'Include at least one symbol'),
    confirmPassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

type SignupFormValues = z.infer<typeof signupSchema>;

const DEFAULT_AVATAR_URL = 'https://placehold.co/200x200/png';

export function SignUp() {
  const navigate = useNavigate();
  const notifySuccess = useNotificationStore((state) => state.notifySuccess);
  const notifyError = useNotificationStore((state) => state.notifyError);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      username: '',
      name: '',
      email: '',
      phone: '',
      photo: '',
      address: '',
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = async (values: SignupFormValues) => {
    try {
      await ApiServices.signup({
        username: values.username,
        name: values.name,
        email: values.email,
        phone: values.phone,
        photo: values.photo || DEFAULT_AVATAR_URL,
        address: values.address,
        password: values.password,
      });
      notifySuccess('Account created. You can now sign in.');
      reset();
      navigate('/login');
    } catch (err) {
      if (axios.isAxiosError(err) && err.response?.status === 409) {
        notifyError('That username is already taken');
      } else {
        notifyError('Could not create account. Check your details and try again.');
      }
    }
  };

  return (
    <main className="mx-auto w-full max-w-xl px-4 py-10 sm:px-6">
      <div className="rounded-md border border-hairline bg-surface p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">
          Create account
        </h1>
        <p className="mt-1 text-sm text-muted">
          Set up your profile for faster checkout and order tracking.
        </p>

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="mt-6 space-y-4"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-username"
                className="block text-xs font-medium text-ink"
              >
                Username
              </label>
              <input
                id="signup-username"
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
                htmlFor="signup-name"
                className="block text-xs font-medium text-ink"
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                {...register('name')}
                className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.name ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.name.message}
                </p>
              ) : null}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-email"
                className="block text-xs font-medium text-ink"
              >
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                {...register('email')}
                className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.email ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.email.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="signup-phone"
                className="block text-xs font-medium text-ink"
              >
                Mobile phone
              </label>
              <input
                id="signup-phone"
                type="tel"
                placeholder="+56912345678"
                autoComplete="tel"
                {...register('phone')}
                className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.phone ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.phone.message}
                </p>
              ) : null}
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-address"
              className="block text-xs font-medium text-ink"
            >
              Shipping address
            </label>
            <input
              id="signup-address"
              type="text"
              autoComplete="street-address"
              {...register('address')}
              className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
            />
            {errors.address ? (
              <p className="mt-1 text-xs text-danger">
                {errors.address.message}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="signup-photo"
              className="block text-xs font-medium text-ink"
            >
              Avatar URL <span className="text-muted">(optional)</span>
            </label>
            <input
              id="signup-photo"
              type="url"
              placeholder="https://placehold.co/200x200/png"
              {...register('photo')}
              className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
            />
            {errors.photo ? (
              <p className="mt-1 text-xs text-danger">{errors.photo.message}</p>
            ) : null}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="signup-password"
                className="block text-xs font-medium text-ink"
              >
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                {...register('password')}
                className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.password ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.password.message}
                </p>
              ) : null}
            </div>

            <div>
              <label
                htmlFor="signup-confirm"
                className="block text-xs font-medium text-ink"
              >
                Confirm password
              </label>
              <input
                id="signup-confirm"
                type="password"
                autoComplete="new-password"
                {...register('confirmPassword')}
                className="mt-1.5 h-10 w-full rounded-md border border-hairline bg-canvas px-3 text-sm text-ink focus:border-accent focus:bg-surface focus:outline-none"
              />
              {errors.confirmPassword ? (
                <p className="mt-1 text-xs text-danger">
                  {errors.confirmPassword.message}
                </p>
              ) : null}
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            loading={isSubmitting}
            className="mt-2"
          >
            Create account
          </Button>
        </form>

        <p className="mt-6 border-t border-hairline pt-4 text-center text-xs text-muted">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-accent hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

export default SignUp;
