import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import Button from '../components/common/Button';
import { api } from '../services/api';
import {
  UserPlus,
  Sparkles,
  AlertCircle,
  CheckCircle2,
  User,
  Mail,
  Lock,
  School,
  GraduationCap,
  Layers,
  Check,
  ChevronDown,
  X,
  Plus,
  Eye,
  EyeOff,
  ArrowRight,
  ArrowLeft,
  Search,
  ShieldCheck,
  Briefcase
} from 'lucide-react';

const COURSE_OPTIONS = [
  'B.Tech (Bachelor of Technology)',
  'B.E. (Bachelor of Engineering)',
  'BCA (Bachelor of Computer Applications)',
  'B.Sc (Bachelor of Science)',
  'MCA (Master of Computer Applications)',
  'M.Tech (Master of Technology)',
  'M.Sc (Master of Science)',
  'B.Des (Bachelor of Design)',
  'M.Des (Master of Design)',
  'MBA (Technology & Management)',
  'Other / Custom Degree'
];

const BRANCH_OPTIONS = [
  'Computer Science & Engineering (CSE)',
  'Information Technology (IT)',
  'Artificial Intelligence & Data Science (AI/DS)',
  'AI & Machine Learning (AIML)',
  'Software Engineering (SE)',
  'Electronics & Communication Engineering (ECE)',
  'Electrical & Electronics Engineering (EEE)',
  'Mechanical Engineering (ME)',
  'Civil Engineering (CE)',
  'Design & Human-Computer Interaction (HCI)',
  'Cybersecurity & Digital Forensics',
  'Robotics & Automation',
  'Data Science & Analytics',
  'Other Specialization'
];

const ROLES = [
  'Full Stack Developer',
  'Frontend Developer',
  'Backend Developer',
  'Data Scientist',
  'UI/UX Designer',
  'Cloud Engineer',
  'Mobile Developer',
  'Cybersecurity Specialist',
  'Product Manager'
];

const POPULAR_SKILLS = [
  'React.js',
  'Python',
  'Node.js',
  'JavaScript',
  'SQL',
  'Figma',
  'Machine Learning',
  'Tailwind CSS',
  'MongoDB',
  'Docker',
  'AWS',
  'Git'
];

const SignupPage = () => {
  const { signup, authState } = useApp();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const returnUrl = searchParams.get('returnUrl') || '/dashboard';

  // Step 1: Details, Step 2: Password & Credentials
  const [currentStep, setCurrentStep] = useState(1);

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    university: '',
    course: 'B.Tech (Bachelor of Technology)',
    customCourse: '',
    year: 'Year 2',
    branch: 'Computer Science & Engineering (CSE)',
    customBranch: '',
    primaryRole: 'Full Stack Developer',
    skills: ['React.js', 'Node.js'],
    agreedToTerms: false
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // Master skills from database
  const [allSkills, setAllSkills] = useState([]);
  const [skillSearchQuery, setSkillSearchQuery] = useState('');
  const [isSkillDropdownOpen, setIsSkillDropdownOpen] = useState(false);
  const skillDropdownRef = useRef(null);

  // If already logged in, redirect
  useEffect(() => {
    if (authState.isAuthenticated) {
      navigate(returnUrl, { replace: true });
    }
  }, [authState.isAuthenticated, navigate, returnUrl]);

  // Fetch skills from MySQL dictionary endpoint
  useEffect(() => {
    let isMounted = true;
    const fetchSkills = async () => {
      try {
        const res = await api.get('/skills');
        if (res.data && Array.isArray(res.data) && res.data.length > 0) {
          if (isMounted) {
            const skillNames = res.data.map((s) => s.Skill_Name);
            setAllSkills(Array.from(new Set([...skillNames, ...POPULAR_SKILLS])));
          }
        } else {
          if (isMounted) {
            setAllSkills(POPULAR_SKILLS);
          }
        }
      } catch {
        if (isMounted) {
          setAllSkills(POPULAR_SKILLS);
        }
      }
    };
    fetchSkills();
    return () => {
      isMounted = false;
    };
  }, []);

  // Close skill dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (skillDropdownRef.current && !skillDropdownRef.current.contains(event.target)) {
        setIsSkillDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    // Clear inline error on change
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: null }));
    }
  };

  // Toggle skill selection
  const handleToggleSkill = (skill) => {
    setFormData((prev) => {
      const exists = prev.skills.includes(skill);
      const updated = exists ? prev.skills.filter((s) => s !== skill) : [...prev.skills, skill];
      return { ...prev, skills: updated };
    });
  };

  // Add custom skill typed by user
  const handleAddCustomSkill = () => {
    const trimmed = skillSearchQuery.trim();
    if (!trimmed) return;
    if (!formData.skills.includes(trimmed)) {
      setFormData((prev) => ({
        ...prev,
        skills: [...prev.skills, trimmed]
      }));
      if (!allSkills.includes(trimmed)) {
        setAllSkills((prev) => [trimmed, ...prev]);
      }
    }
    setSkillSearchQuery('');
  };

  // Remove skill
  const handleRemoveSkill = (skill) => {
    setFormData((prev) => ({
      ...prev,
      skills: prev.skills.filter((s) => s !== skill)
    }));
  };

  // Validate Step 1 (Personal & Academic Details)
  const validateStep1 = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full Name is required.';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim()) {
      newErrors.email = 'Email address is required.';
    } else if (!emailRegex.test(formData.email.trim())) {
      newErrors.email = 'Please provide a valid email format.';
    }

    if (!formData.university.trim()) {
      newErrors.university = 'University or college name is required.';
    }

    const finalCourse =
      formData.course === 'Other / Custom Degree' ? formData.customCourse.trim() : formData.course;
    if (!finalCourse) {
      newErrors.course = 'Please select or specify your Course / Degree.';
    }

    const finalBranch =
      formData.branch === 'Other Specialization' ? formData.customBranch.trim() : formData.branch;
    if (!finalBranch) {
      newErrors.branch = 'Please select or specify your Branch / Specialization.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Validate Step 2 (Password & Credentials)
  const validateStep2 = () => {
    const newErrors = {};

    if (!formData.password) {
      newErrors.password = 'Password is required.';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters.';
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = 'Confirm your password.';
    } else if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match.';
    }

    if (!formData.agreedToTerms) {
      newErrors.agreedToTerms = 'You must agree to the SkillSync terms and privacy policy.';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Advance to Step 2
  const handleNextStep = (e) => {
    if (e) e.preventDefault();
    if (validateStep1()) {
      setCurrentStep(2);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  // Return to Step 1
  const handlePrevStep = () => {
    setCurrentStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Final Form Submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep1()) {
      setCurrentStep(1);
      return;
    }
    if (!validateStep2()) {
      return;
    }

    const finalCourse =
      formData.course === 'Other / Custom Degree' ? formData.customCourse.trim() : formData.course;
    const finalBranch =
      formData.branch === 'Other Specialization' ? formData.customBranch.trim() : formData.branch;

    const submissionPayload = {
      ...formData,
      course: finalCourse,
      branch: finalBranch,
      skills: formData.skills
    };

    setLoading(true);
    const result = await signup(submissionPayload);
    setLoading(false);

    if (result.success) {
      navigate(returnUrl, { replace: true });
    } else {
      setErrors((prev) => ({ ...prev, general: result.error || 'Failed to create account.' }));
    }
  };

  // Filter skills for dropdown search
  const filteredSkills = allSkills.filter((sk) =>
    sk.toLowerCase().includes(skillSearchQuery.toLowerCase())
  );

  const selectedCourseDisplay =
    formData.course === 'Other / Custom Degree' ? formData.customCourse || 'Custom Degree' : formData.course;

  const selectedBranchDisplay =
    formData.branch === 'Other Specialization' ? formData.customBranch || 'Custom Branch' : formData.branch;

  return (
    <div className="min-h-[calc(100vh-140px)] flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-[#2563EB] to-[#06B6D4] text-white shadow-md shadow-blue-500/20 mb-1">
            <UserPlus className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-3xl font-extrabold text-[#0F172A] tracking-tight">
            Create your SkillSync account
          </h1>
          <p className="text-sm text-[#475569]">
            Step {currentStep} of 2 — {currentStep === 1 ? 'Personal & Academic Details' : 'Password & Security'}
          </p>
        </div>

        {/* 2-Part Stepper Tabs */}
        <div className="grid grid-cols-2 gap-3 bg-slate-100/80 p-1.5 rounded-2xl border border-slate-200">
          <button
            type="button"
            onClick={() => setCurrentStep(1)}
            className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              currentStep === 1
                ? 'bg-white text-[#2563EB] shadow-sm shadow-slate-200 border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep === 1 ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              1
            </span>
            <span>Profile & Details</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (validateStep1()) {
                setCurrentStep(2);
              }
            }}
            className={`flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
              currentStep === 2
                ? 'bg-white text-[#2563EB] shadow-sm shadow-slate-200 border border-slate-200/60'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span
              className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                currentStep === 2 ? 'bg-[#2563EB] text-white' : 'bg-slate-200 text-slate-700'
              }`}
            >
              2
            </span>
            <span>Password & Security</span>
          </button>
        </div>

        {/* Form Container */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200 shadow-sm space-y-6">
          {errors.general && (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{errors.general}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* ======================================================== */}
            {/* PART 1: PROFILE & ACADEMIC DETAILS */}
            {/* ======================================================== */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-fadeIn">
                {/* 1. Personal Info */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
                      <User className="w-3.5 h-3.5" />
                      1. Personal Information
                    </h2>
                    <span className="text-[11px] text-slate-400 font-medium">* Required</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Full Name *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="e.g. Neha Kapoor"
                          className={`w-full text-sm rounded-xl border p-2.5 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                            errors.fullName ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                          }`}
                        />
                      </div>
                      {errors.fullName && <p className="text-[11px] text-red-600 mt-1">{errors.fullName}</p>}
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Email Address *
                      </label>
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="student@university.edu"
                        className={`w-full text-sm rounded-xl border p-2.5 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                          errors.email ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                        }`}
                      />
                      {errors.email && <p className="text-[11px] text-red-600 mt-1">{errors.email}</p>}
                    </div>
                  </div>
                </div>

                {/* 2. Academic Background with Dropdowns */}
                <div className="space-y-4 pt-1">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
                      <GraduationCap className="w-4 h-4" />
                      2. Academic & University Background
                    </h2>
                    <span className="text-[11px] text-slate-400 font-medium">Dropdown Options</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* University */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        University / College *
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          name="university"
                          value={formData.university}
                          onChange={handleChange}
                          placeholder="e.g. National Institute of Technology, Trichy"
                          className={`w-full text-sm rounded-xl border p-2.5 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                            errors.university ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                          }`}
                        />
                      </div>
                      {errors.university && (
                        <p className="text-[11px] text-red-600 mt-1">{errors.university}</p>
                      )}
                    </div>

                    {/* Course Dropdown */}
                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Course / Degree *
                      </label>
                      <div className="relative">
                        <select
                          name="course"
                          value={formData.course}
                          onChange={handleChange}
                          className="w-full text-sm rounded-xl border border-slate-200 p-2.5 pr-8 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-white appearance-none cursor-pointer"
                        >
                          {COURSE_OPTIONS.map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                      </div>

                      {formData.course === 'Other / Custom Degree' && (
                        <input
                          type="text"
                          name="customCourse"
                          value={formData.customCourse}
                          onChange={handleChange}
                          placeholder="Specify degree name (e.g. Dual Degree BS-MS)"
                          className="w-full text-sm rounded-xl border border-slate-200 p-2.5 mt-2 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                      )}
                      {errors.course && <p className="text-[11px] text-red-600 mt-1">{errors.course}</p>}
                    </div>

                    {/* Current Year Dropdown */}
                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Current Year *
                      </label>
                      <div className="relative">
                        <select
                          name="year"
                          value={formData.year}
                          onChange={handleChange}
                          className="w-full text-sm rounded-xl border border-slate-200 p-2.5 pr-8 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-white appearance-none cursor-pointer"
                        >
                          <option value="Year 1">Year 1 (Freshman)</option>
                          <option value="Year 2">Year 2 (Sophomore)</option>
                          <option value="Year 3">Year 3 (Junior)</option>
                          <option value="Year 4">Year 4 (Senior)</option>
                          <option value="Postgraduate">Postgraduate</option>
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                      </div>
                    </div>

                    {/* Branch Dropdown */}
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Branch / Specialization *
                      </label>
                      <div className="relative">
                        <select
                          name="branch"
                          value={formData.branch}
                          onChange={handleChange}
                          className="w-full text-sm rounded-xl border border-slate-200 p-2.5 pr-8 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-white appearance-none cursor-pointer"
                        >
                          {BRANCH_OPTIONS.map((b) => (
                            <option key={b} value={b}>
                              {b}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                      </div>

                      {formData.branch === 'Other Specialization' && (
                        <input
                          type="text"
                          name="customBranch"
                          value={formData.customBranch}
                          onChange={handleChange}
                          placeholder="Specify branch (e.g. Bio-Informatics, Aerospace)"
                          className="w-full text-sm rounded-xl border border-slate-200 p-2.5 mt-2 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                      )}
                      {errors.branch && <p className="text-[11px] text-red-600 mt-1">{errors.branch}</p>}
                    </div>
                  </div>
                </div>

                {/* 3. Role & Skills Dropdown Multi-Select */}
                <div className="space-y-4 pt-1">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-100">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[#2563EB] flex items-center gap-1.5">
                      <Briefcase className="w-4 h-4" />
                      3. Primary Role & Skills (From Database)
                    </h2>
                    <span className="text-[11px] text-slate-400 font-medium">Selectable Chips</span>
                  </div>

                  <div className="space-y-4">
                    {/* Primary Role Dropdown */}
                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Primary Role
                      </label>
                      <div className="relative">
                        <select
                          name="primaryRole"
                          value={formData.primaryRole}
                          onChange={handleChange}
                          className="w-full text-sm rounded-xl border border-slate-200 p-2.5 pr-8 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] bg-white appearance-none cursor-pointer"
                        >
                          {ROLES.map((r) => (
                            <option key={r} value={r}>
                              {r}
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-3.5 pointer-events-none" />
                      </div>
                    </div>

                    {/* Interactive Skills Dropdown & Selector */}
                    <div ref={skillDropdownRef} className="space-y-2.5">
                      <label className="block text-xs font-semibold text-[#475569]">
                        Technical Skills ({formData.skills.length} selected)
                      </label>

                      {/* Selected Skills Chips */}
                      {formData.skills.length > 0 ? (
                        <div className="flex flex-wrap gap-1.5 p-2 rounded-xl bg-slate-50 border border-slate-200 min-h-[44px] items-center">
                          {formData.skills.map((skill) => (
                            <span
                              key={skill}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-blue-50 text-[#2563EB] border border-blue-200/80 shadow-xs"
                            >
                              {skill}
                              <button
                                type="button"
                                onClick={() => handleRemoveSkill(skill)}
                                className="w-3.5 h-3.5 rounded-full hover:bg-blue-200 text-blue-600 flex items-center justify-center transition-colors"
                              >
                                <X className="w-2.5 h-2.5" />
                              </button>
                            </span>
                          ))}
                        </div>
                      ) : (
                        <p className="text-xs text-slate-400 italic">No skills selected yet. Choose from dropdown or quick-add below.</p>
                      )}

                      {/* Dropdown trigger and search input */}
                      <div className="relative">
                        <div
                          onClick={() => setIsSkillDropdownOpen((prev) => !prev)}
                          className="flex items-center justify-between w-full text-sm rounded-xl border border-slate-200 p-2.5 bg-white cursor-pointer hover:border-slate-300 transition-colors"
                        >
                          <div className="flex items-center gap-2 text-slate-500">
                            <Search className="w-4 h-4 text-slate-400" />
                            <span className="text-xs">Search and select skills from catalog...</span>
                          </div>
                          <ChevronDown
                            className={`w-4 h-4 text-slate-400 transition-transform ${
                              isSkillDropdownOpen ? 'rotate-180' : ''
                            }`}
                          />
                        </div>

                        {/* Dropdown Menu */}
                        {isSkillDropdownOpen && (
                          <div className="absolute z-20 left-0 right-0 mt-1.5 p-3 bg-white rounded-2xl border border-slate-200 shadow-xl space-y-3">
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={skillSearchQuery}
                                onChange={(e) => setSkillSearchQuery(e.target.value)}
                                placeholder="Search or type a new skill..."
                                className="flex-1 text-xs rounded-xl border border-slate-200 px-3 py-2 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                                autoFocus
                                onKeyDown={(e) => {
                                  if (e.key === 'Enter') {
                                    e.preventDefault();
                                    handleAddCustomSkill();
                                  }
                                }}
                              />
                              {skillSearchQuery.trim() && (
                                <button
                                  type="button"
                                  onClick={handleAddCustomSkill}
                                  className="px-3 py-1.5 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors shrink-0 flex items-center gap-1"
                                >
                                  <Plus className="w-3.5 h-3.5" /> Add
                                </button>
                              )}
                            </div>

                            {/* Scrollable list of catalog skills */}
                            <div className="max-h-48 overflow-y-auto space-y-1 pr-1 custom-scrollbar">
                              {filteredSkills.length > 0 ? (
                                filteredSkills.map((skill) => {
                                  const isSelected = formData.skills.includes(skill);
                                  return (
                                    <button
                                      key={skill}
                                      type="button"
                                      onClick={() => handleToggleSkill(skill)}
                                      className={`w-full flex items-center justify-between px-3 py-1.5 rounded-xl text-xs text-left transition-colors ${
                                        isSelected
                                          ? 'bg-blue-50 text-[#2563EB] font-semibold'
                                          : 'hover:bg-slate-50 text-slate-700'
                                      }`}
                                    >
                                      <span>{skill}</span>
                                      {isSelected && <Check className="w-3.5 h-3.5 text-[#2563EB]" />}
                                    </button>
                                  );
                                })
                              ) : (
                                <div className="text-center py-3 text-xs text-slate-400">
                                  No matching skills found. Click "Add" above to add "{skillSearchQuery}".
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Quick-add suggestions */}
                      <div className="pt-1">
                        <span className="text-[11px] font-semibold text-slate-400 block mb-1.5">
                          Quick Add Popular Skills:
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {POPULAR_SKILLS.map((skill) => {
                            const isSelected = formData.skills.includes(skill);
                            return (
                              <button
                                key={skill}
                                type="button"
                                onClick={() => handleToggleSkill(skill)}
                                className={`text-[11px] font-medium px-2 py-0.5 rounded-md border transition-all ${
                                  isSelected
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                    : 'bg-white text-slate-600 border-slate-200 hover:border-blue-400 hover:text-blue-600'
                                }`}
                              >
                                {isSelected ? '✓ ' : '+ '}
                                {skill}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Continue to Step 2 Button */}
                <div className="pt-2">
                  <Button
                    type="button"
                    variant="primary"
                    size="lg"
                    className="w-full shadow-md justify-center"
                    icon={ArrowRight}
                    onClick={handleNextStep}
                  >
                    Next: Set Password & Security
                  </Button>
                </div>
              </div>
            )}

            {/* ======================================================== */}
            {/* PART 2: PASSWORD, SECURITY & FINAL SUBMISSION */}
            {/* ======================================================== */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-fadeIn">
                {/* Review Brief from Step 1 */}
                <div className="p-4 rounded-2xl bg-blue-50/50 border border-blue-100 flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-[#0F172A]">{formData.fullName || 'Anonymous'}</p>
                    <p className="text-[11px] text-[#475569]">
                      {formData.email} • {selectedCourseDisplay} ({formData.year})
                    </p>
                    <p className="text-[11px] text-blue-700 font-medium">
                      {selectedBranchDisplay} • {formData.skills.length} skills selected
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handlePrevStep}
                    className="text-xs text-[#2563EB] font-bold hover:underline py-1 px-2.5 rounded-lg hover:bg-blue-100/50 transition-colors"
                  >
                    Edit Details
                  </button>
                </div>

                {/* Password Credentials */}
                <div className="space-y-4">
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[#2563EB] pb-1.5 border-b border-slate-100 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5" />
                    Security & Credentials
                  </h2>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Password */}
                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Password * (min 6 chars)
                      </label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          name="password"
                          value={formData.password}
                          onChange={handleChange}
                          placeholder="••••••••"
                          className={`w-full text-sm rounded-xl border p-2.5 pr-10 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                            errors.password ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.password && <p className="text-[11px] text-red-600 mt-1">{errors.password}</p>}
                    </div>

                    {/* Confirm Password */}
                    <div>
                      <label className="block text-xs font-semibold text-[#475569] mb-1">
                        Confirm Password *
                      </label>
                      <div className="relative">
                        <input
                          type={showConfirmPassword ? 'text' : 'password'}
                          name="confirmPassword"
                          value={formData.confirmPassword}
                          onChange={handleChange}
                          placeholder="••••••••"
                          className={`w-full text-sm rounded-xl border p-2.5 pr-10 text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#2563EB] ${
                            errors.confirmPassword ? 'border-red-400 bg-red-50/20' : 'border-slate-200'
                          }`}
                        />
                        <button
                          type="button"
                          onClick={() => setShowConfirmPassword((prev) => !prev)}
                          className="absolute right-3 top-3 text-slate-400 hover:text-slate-600 focus:outline-none"
                        >
                          {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {errors.confirmPassword && (
                        <p className="text-[11px] text-red-600 mt-1">{errors.confirmPassword}</p>
                      )}
                    </div>
                  </div>

                  {/* Password helper check */}
                  {formData.password && (
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80 text-[11px] space-y-1">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        {formData.password.length >= 6 ? (
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                        ) : (
                          <AlertCircle className="w-3.5 h-3.5 text-amber-500" />
                        )}
                        <span>Minimum 6 characters ({formData.password.length}/6)</span>
                      </div>
                      {formData.confirmPassword && (
                        <div className="flex items-center gap-1.5 text-slate-600">
                          {formData.password === formData.confirmPassword ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                          ) : (
                            <AlertCircle className="w-3.5 h-3.5 text-red-500" />
                          )}
                          <span>
                            {formData.password === formData.confirmPassword
                              ? 'Passwords match'
                              : 'Passwords do not match'}
                          </span>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Checkbox: Terms */}
                <div className="pt-1">
                  <label className="flex items-start gap-2.5 cursor-pointer">
                    <input
                      type="checkbox"
                      name="agreedToTerms"
                      checked={formData.agreedToTerms}
                      onChange={handleChange}
                      className="mt-1 w-4 h-4 rounded text-[#2563EB] focus:ring-[#2563EB]"
                    />
                    <span className="text-xs text-[#475569] leading-relaxed">
                      I agree to the SkillSync terms and privacy policy. I certify that my student academic details
                      ({selectedCourseDisplay}, {selectedBranchDisplay}) are accurate for hackathon team formation
                      and eligibility checking.
                    </span>
                  </label>
                  {errors.agreedToTerms && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.agreedToTerms}</p>
                  )}
                </div>

                {/* Back and Submit Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="lg"
                    className="w-full justify-center order-2 sm:order-1"
                    icon={ArrowLeft}
                    onClick={handlePrevStep}
                  >
                    Back to Details
                  </Button>

                  <Button
                    type="submit"
                    variant="primary"
                    size="lg"
                    className="w-full shadow-md justify-center order-1 sm:order-2"
                    icon={UserPlus}
                    disabled={loading}
                  >
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </Button>
                </div>
              </div>
            )}
          </form>

          {/* Footer Log in link */}
          <div className="pt-4 border-t border-slate-100 text-center">
            <p className="text-xs text-[#64748B]">
              Already have an account?{' '}
              <Link
                to={`/login${returnUrl !== '/dashboard' ? `?returnUrl=${encodeURIComponent(returnUrl)}` : ''}`}
                className="font-bold text-[#2563EB] hover:underline"
              >
                Log in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;
