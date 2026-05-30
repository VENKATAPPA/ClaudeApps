'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useAppDispatch, useAppSelector } from '@/store/hooks'
import { register as registerUser } from '@/store/slices/authSlice'
import { motion } from 'framer-motion'
import { Scale, Loader2, User, Briefcase, Landmark, BookOpen, Building2, Users } from 'lucide-react'

const USER_TYPES = [
  { value: 'Citizen', label: 'Citizen', icon: User, description: 'General public seeking legal help' },
  { value: 'Lawyer', label: 'Advocate / Lawyer', icon: Briefcase, description: 'Practicing advocate with Bar Council' },
  { value: 'Judge', label: 'Judicial Officer', icon: Landmark, description: 'Judge or magistrate' },
  { value: 'LegalResearcher', label: 'Legal Researcher', icon: BookOpen, description: 'Academic or law researcher' },
  { value: 'GovernmentOfficial', label: 'Government Official', icon: Building2, description: 'Central or state government' },
  { value: 'LawFirmAdmin', label: 'Law Firm Admin', icon: Users, description: 'Managing a law firm' },
]

const registerSchema = z.object({
  firstName: z.string().min(2, 'First name must be at least 2 characters'),
  lastName: z.string().min(1, 'Last name is required'),
  email: z.string().email('Valid email required'),
  password: z.string().min(8, 'Password must be at least 8 characters')
    .regex(/[A-Z]/, 'Must contain an uppercase letter')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
  confirmPassword: z.string(),
  phoneNumber: z.string().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  userType: z.string().min(1, 'Please select your user type'),
  barCouncilNumber: z.string().optional(),
  preferredLanguage: z.string().default('en'),
  agreeToTerms: z.boolean().refine(v => v, 'You must agree to the terms'),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords don't match",
  path: ['confirmPassword'],
})

type RegisterForm = z.infer<typeof registerSchema>

export default function RegisterPage() {
  const [step, setStep] = useState(1)
  const router = useRouter()
  const dispatch = useAppDispatch()
  const { isLoading, error } = useAppSelector(state => state.auth)

  const { register, handleSubmit, watch, setValue, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: { userType: '', preferredLanguage: 'en', agreeToTerms: false },
  })

  const selectedType = watch('userType')
  const password = watch('password')

  const onSubmit = async (data: RegisterForm) => {
    const result = await dispatch(registerUser({
      firstName: data.firstName,
      lastName: data.lastName,
      email: data.email,
      password: data.password,
      phoneNumber: data.phoneNumber,
      userType: data.userType,
      barCouncilNumber: data.barCouncilNumber,
      preferredLanguage: data.preferredLanguage,
    }))
    if (registerUser.fulfilled.match(result)) router.push('/dashboard')
  }

  const passwordStrength = () => {
    if (!password) return 0
    let score = 0
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++
    return score
  }

  const strengthColors = ['bg-red-500', 'bg-orange-500', 'bg-yellow-500', 'bg-green-500']
  const strengthLabels = ['Weak', 'Fair', 'Good', 'Strong']

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-950 via-primary-900 to-primary-800 flex items-center justify-center p-4 py-12">
      <div className="w-full max-w-lg relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/10 backdrop-blur-xl rounded-2xl border border-white/20 p-8 shadow-2xl"
        >
          {/* Header */}
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-br from-saffron-500 to-primary-600 mb-3">
              <Scale className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-heading font-bold text-white">Create Account</h1>
            <p className="text-sm text-primary-300 mt-1">Join NyayaVerse AI Legal Platform</p>
          </div>

          {/* Step indicator */}
          <div className="flex items-center justify-center gap-2 mb-6">
            {[1, 2, 3].map(s => (
              <div key={s} className={`h-2 rounded-full transition-all duration-300 ${s === step ? 'w-8 bg-saffron-400' : s < step ? 'w-4 bg-primary-400' : 'w-4 bg-white/20'}`} />
            ))}
          </div>

          {error && (
            <div className="mb-4 p-3 rounded-lg bg-red-500/20 border border-red-500/30 text-red-200 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {step === 1 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <p className="text-sm text-primary-200 mb-4">Step 1: Select your role</p>
                <div className="grid grid-cols-2 gap-3">
                  {USER_TYPES.map(({ value, label, icon: Icon, description }) => (
                    <button
                      key={value}
                      type="button"
                      onClick={() => { setValue('userType', value); setStep(2) }}
                      className={`p-3 rounded-xl border text-left transition-all duration-200 group
                        ${selectedType === value
                          ? 'border-saffron-400 bg-saffron-500/20'
                          : 'border-white/20 bg-white/5 hover:bg-white/10 hover:border-white/40'}`}
                    >
                      <Icon className={`w-5 h-5 mb-2 ${selectedType === value ? 'text-saffron-400' : 'text-primary-300 group-hover:text-white'}`} />
                      <p className="text-white text-xs font-medium">{label}</p>
                      <p className="text-primary-400 text-xs mt-0.5">{description}</p>
                    </button>
                  ))}
                </div>
                {errors.userType && <p className="text-xs text-red-300">{errors.userType.message}</p>}
              </motion.div>
            )}

            {step === 2 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <p className="text-sm text-primary-200">Step 2: Personal Information</p>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <input {...register('firstName')} placeholder="First Name"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-primary-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400" />
                    {errors.firstName && <p className="mt-1 text-xs text-red-300">{errors.firstName.message}</p>}
                  </div>
                  <div>
                    <input {...register('lastName')} placeholder="Last Name"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-primary-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400" />
                    {errors.lastName && <p className="mt-1 text-xs text-red-300">{errors.lastName.message}</p>}
                  </div>
                </div>
                <div>
                  <input {...register('email')} type="email" placeholder="Email Address"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-primary-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400" />
                  {errors.email && <p className="mt-1 text-xs text-red-300">{errors.email.message}</p>}
                </div>
                <div>
                  <input {...register('phoneNumber')} type="tel" placeholder="10-digit Mobile Number"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-primary-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400" />
                  {errors.phoneNumber && <p className="mt-1 text-xs text-red-300">{errors.phoneNumber.message}</p>}
                </div>
                {selectedType === 'Lawyer' && (
                  <div>
                    <input {...register('barCouncilNumber')} placeholder="Bar Council Registration Number"
                      className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-primary-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400" />
                  </div>
                )}
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep(1)}
                    className="flex-1 py-2.5 rounded-xl border border-white/20 text-white text-sm hover:bg-white/10 transition-colors">
                    Back
                  </button>
                  <button type="button" onClick={() => setStep(3)}
                    className="flex-1 py-2.5 rounded-xl bg-saffron-500 text-white font-medium text-sm hover:bg-saffron-400 transition-colors">
                    Continue
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
                <p className="text-sm text-primary-200">Step 3: Set your password</p>
                <div>
                  <input {...register('password')} type="password" placeholder="Create Password"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-primary-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400" />
                  {password && (
                    <div className="mt-2 flex gap-1">
                      {[1, 2, 3, 4].map(i => (
                        <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i <= passwordStrength() ? strengthColors[passwordStrength() - 1] : 'bg-white/20'}`} />
                      ))}
                      <span className="text-xs text-primary-300 ml-2">{strengthLabels[passwordStrength() - 1] || ''}</span>
                    </div>
                  )}
                  {errors.password && <p className="mt-1 text-xs text-red-300">{errors.password.message}</p>}
                </div>
                <div>
                  <input {...register('confirmPassword')} type="password" placeholder="Confirm Password"
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-primary-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400" />
                  {errors.confirmPassword && <p className="mt-1 text-xs text-red-300">{errors.confirmPassword.message}</p>}
                </div>
                <div>
                  <select {...register('preferredLanguage')}
                    className="w-full px-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white text-sm focus:outline-none focus:ring-2 focus:ring-saffron-400 [&>option]:bg-gray-900">
                    <option value="en">English</option>
                    <option value="hi">हिंदी (Hindi)</option>
                    <option value="ta">தமிழ் (Tamil)</option>
                    <option value="te">తెలుగు (Telugu)</option>
                    <option value="kn">ಕನ್ನಡ (Kannada)</option>
                    <option value="ml">മലയാളം (Malayalam)</option>
                    <option value="bn">বাংলা (Bengali)</option>
                    <option value="mr">मराठी (Marathi)</option>
                  </select>
                </div>
                <label className="flex items-start gap-2 cursor-pointer">
                  <input {...register('agreeToTerms')} type="checkbox" className="mt-0.5 rounded border-white/30 bg-white/10 text-saffron-500" />
                  <span className="text-xs text-primary-300">
                    I agree to the{' '}
                    <Link href="/terms" className="text-saffron-400 hover:underline">Terms of Service</Link>
                    {' '}and{' '}
                    <Link href="/privacy" className="text-saffron-400 hover:underline">Privacy Policy</Link>
                    , and consent to data processing as per the DPDP Act 2023.
                  </span>
                </label>
                {errors.agreeToTerms && <p className="text-xs text-red-300">{errors.agreeToTerms.message}</p>}
                <div className="flex gap-2">
                  <button type="button" onClick={() => setStep(2)}
                    className="flex-1 py-2.5 rounded-xl border border-white/20 text-white text-sm hover:bg-white/10 transition-colors">
                    Back
                  </button>
                  <button type="submit" disabled={isLoading}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-saffron-500 to-saffron-600 text-white font-semibold text-sm
                      hover:from-saffron-400 hover:to-saffron-500 disabled:opacity-60 flex items-center justify-center gap-2">
                    {isLoading ? <><Loader2 className="w-4 h-4 animate-spin" />Creating...</> : 'Create Account'}
                  </button>
                </div>
              </motion.div>
            )}
          </form>

          <p className="mt-6 text-center text-sm text-primary-300">
            Already have an account?{' '}
            <Link href="/login" className="text-saffron-400 hover:text-saffron-300 font-medium">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  )
}
