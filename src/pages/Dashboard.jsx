import { useCallback, useEffect, useMemo, useState } from "react";
import {
	Users,
	UserCheck,
	UserX,
	Clock3,
	CalendarDays,
	CalendarCheck,
	CheckCircle2,
	XCircle,
	RefreshCw,
	ShieldCheck,
	ArrowUpRight,
	BriefcaseBusiness,
	Activity,
	Timer,
	Building2,
} from "lucide-react";

import { Link } from "react-router-dom";

import { reportApi } from "src/apis/report.api";

/* ============================================================
   DEFAULT DATA
============================================================ */

const DEFAULT_DASHBOARD = {
	employees: {
		total: 0,
		active: 0,
		inactive: 0,
	},

	users: {
		total: 0,
		active: 0,
		inactive: 0,
	},

	attendance: {
		total: 0,
		PRESENT: 0,
		ABSENT: 0,
		HALF_DAY: 0,
		LATE: 0,
		ON_LEAVE: 0,
		HOLIDAY: 0,
		WEEK_OFF: 0,
	},

	leave: {
		totalRequests: 0,
		totalDays: 0,
		pending: 0,
		approved: 0,
		rejected: 0,
		cancelled: 0,
		approvedDays: 0,
		pendingDays: 0,
		rejectedDays: 0,
		cancelledDays: 0,
	},
};

/* ============================================================
   HELPERS
============================================================ */

const number = (value) => {
	const result = Number(value);

	return Number.isFinite(result) ? result : 0;
};

const normalizeDashboard = (data = {}) => {
	return {
		employees: {
			...DEFAULT_DASHBOARD.employees,
			...(data.employees || {}),
		},

		users: {
			...DEFAULT_DASHBOARD.users,
			...(data.users || {}),
		},

		attendance: {
			...DEFAULT_DASHBOARD.attendance,
			...(data.attendance || {}),
		},

		leave: {
			...DEFAULT_DASHBOARD.leave,
			...(data.leave || {}),
		},
	};
};

const getApiData = (response) => {
	return (
		response?.data?.data ??
		response?.data ??
		{}
	);
};

/* ============================================================
   DASHBOARD
============================================================ */

const Dashboard = () => {
	const [dashboard, setDashboard] = useState(
		DEFAULT_DASHBOARD,
	);

	const [loading, setLoading] = useState(true);

	const [refreshing, setRefreshing] =
		useState(false);

	const [error, setError] = useState("");

	/* ========================================================
	   LOAD DASHBOARD
	======================================================== */

	const loadDashboard = useCallback(
		async (refresh = false) => {
			try {
				if (refresh) {
					setRefreshing(true);
				} else {
					setLoading(true);
				}

				setError("");

				const response =
					await reportApi.dashboard();

				const data =
					getApiData(response);

				setDashboard(
					normalizeDashboard(data),
				);
			} catch (err) {
				console.error(
					"Dashboard API error:",
					err,
				);

				setError(
					err?.response?.data
						?.message ||
						"Unable to load dashboard.",
				);
			} finally {
				setLoading(false);
				setRefreshing(false);
			}
		},
		[],
	);

	useEffect(() => {
		loadDashboard();
	}, [loadDashboard]);

	/* ========================================================
	   DATA
	======================================================== */

	const employees = dashboard.employees;
	const attendance = dashboard.attendance;
	const leave = dashboard.leave;
	const users = dashboard.users;

	/* ========================================================
	   CALCULATIONS
	======================================================== */

	const activeEmployees =
		number(employees.active);

	const totalEmployees =
		number(employees.total);

	const present =
		number(attendance.PRESENT);

	const absent =
		number(attendance.ABSENT);

	const late =
		number(attendance.LATE);

	const halfDay =
		number(attendance.HALF_DAY);

	const onLeave =
		number(attendance.ON_LEAVE);

	const holiday =
		number(attendance.HOLIDAY);

	const weekOff =
		number(attendance.WEEK_OFF);

	const attendancePercentage = useMemo(() => {
		if (!activeEmployees) {
			return 0;
		}

		return Math.min(
			100,
			Math.round(
				(present / activeEmployees) *
					100,
			),
		);
	}, [activeEmployees, present]);

	const activePercentage = useMemo(() => {
		if (!totalEmployees) {
			return 0;
		}

		return Math.round(
			(activeEmployees / totalEmployees) *
				100,
		);
	}, [activeEmployees, totalEmployees]);

	const inactivePercentage = useMemo(() => {
		if (!totalEmployees) {
			return 0;
		}

		return Math.round(
			(number(employees.inactive) /
				totalEmployees) *
				100,
		);
	}, [
		employees.inactive,
		totalEmployees,
	]);

	const userActivePercentage = useMemo(() => {
		const total = number(users.total);

		if (!total) {
			return 0;
		}

		return Math.round(
			(number(users.active) / total) *
				100,
		);
	}, [users]);

	const leaveApprovalRate = useMemo(() => {
		const total = number(
			leave.totalRequests,
		);

		if (!total) {
			return 0;
		}

		return Math.round(
			(number(leave.approved) / total) *
				100,
		);
	}, [leave]);

	const totalAttendanceStatuses =
		present +
		absent +
		late +
		halfDay +
		onLeave +
		holiday +
		weekOff;

	/* ========================================================
	   DATE
	======================================================== */

	const today = new Date();

	const formattedDate =
		today.toLocaleDateString("en-IN", {
			weekday: "long",
			day: "2-digit",
			month: "long",
			year: "numeric",
		});

	const formattedTime =
		today.toLocaleTimeString("en-IN", {
			hour: "2-digit",
			minute: "2-digit",
		});

	/* ========================================================
	   LOADING
	======================================================== */

	if (loading) {
		return <DashboardSkeleton />;
	}

	/* ========================================================
	   ERROR
	======================================================== */

	if (error) {
		return (
			<div className="flex min-h-[70vh] items-center justify-center">
				<div className="w-full max-w-md rounded-[28px] border border-slate-200 bg-white p-8 text-center shadow-sm">
					<div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50">
						<XCircle
							size={25}
							className="text-red-500"
						/>
					</div>

					<h2 className="mt-5 text-xl font-semibold text-slate-900">
						Dashboard unavailable
					</h2>

					<p className="mt-2 text-sm leading-6 text-slate-500">
						{error}
					</p>

					<button
						type="button"
						onClick={() =>
							loadDashboard()
						}
						className="mt-6 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-800"
					>
						<RefreshCw
							size={16}
						/>
						Try again
					</button>
				</div>
			</div>
		);
	}

	/* ========================================================
	   UI
	======================================================== */

	return (
		<div className="min-h-full space-y-5">
			{/* ==================================================
			    HERO
			================================================== */}

			<section className="relative overflow-hidden rounded-[30px] border border-slate-200 bg-[#f5f3ed] p-6 shadow-sm sm:p-8">
				{/* Decorative circles */}

				<div className="pointer-events-none absolute -right-20 -top-24 h-64 w-64 rounded-full bg-[#f7d866]/30 blur-2xl" />

				<div className="pointer-events-none absolute bottom-[-100px] right-[25%] h-56 w-56 rounded-full bg-white/80 blur-3xl" />

				<div className="relative">
					<div className="flex flex-col gap-6 xl:flex-row xl:items-end xl:justify-between">
						<div>
							<div className="mb-4 inline-flex items-center gap-2 rounded-full border border-slate-300/70 bg-white/70 px-3 py-1.5 text-xs font-medium text-slate-600 backdrop-blur">
								<span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

								HRMS Overview
							</div>

							<h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl lg:text-5xl">
								Good morning,
								<br className="hidden sm:block" />
								<span className="text-slate-600">
									manage your
									workforce.
								</span>
							</h1>

							<p className="mt-4 max-w-xl text-sm leading-6 text-slate-600 sm:text-base">
								Everything important
								about your employees,
								attendance and leave
								activity in one place.
							</p>
						</div>

						<div className="flex items-center gap-3">
							<div className="rounded-2xl border border-white/80 bg-white/70 px-4 py-3 backdrop-blur">
								<p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
									Today
								</p>

								<p className="mt-1 text-sm font-semibold text-slate-800">
									{formattedDate}
								</p>
							</div>

							<button
								type="button"
								onClick={() =>
									loadDashboard(
										true,
									)
								}
								disabled={
									refreshing
								}
								className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/80 bg-white/80 text-slate-700 shadow-sm transition hover:bg-white disabled:opacity-60"
								title="Refresh dashboard"
							>
								<RefreshCw
									size={
										18
									}
									className={
										refreshing
											? "animate-spin"
											: ""
									}
								/>
							</button>
						</div>
					</div>

					{/* ==================================================
					    TOP MINI STATS
					================================================== */}

					<div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
						<HeroStat
							label="Employees"
							value={
								totalEmployees
							}
							icon={Users}
						/>

						<HeroStat
							label="Present"
							value={
								present
							}
							icon={
								UserCheck
							}
							accent
						/>

						<HeroStat
							label="Absent"
							value={
								absent
							}
							icon={UserX}
						/>

						<HeroStat
							label="Pending Leave"
							value={
								number(
									leave.pending,
								)
							}
							icon={
								CalendarDays
							}
						/>
					</div>
				</div>
			</section>

			{/* ==================================================
			    MAIN GRID
			================================================== */}

			<div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
				{/* ==================================================
				    ATTENDANCE
				================================================== */}

				<section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-7">
					<div className="flex items-start justify-between">
						<div>
							<div className="flex items-center gap-2">
								<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f5f3ed]">
									<CalendarCheck
										size={
											18
										}
										className="text-slate-800"
									/>
								</div>

								<div>
									<h2 className="font-semibold text-slate-900">
										Today's
										attendance
									</h2>

									<p className="text-xs text-slate-400">
										Live workforce
										summary
									</p>
								</div>
							</div>
						</div>

						<Link
							to="/attendance"
							className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
						>
							<ArrowUpRight
								size={17}
							/>
						</Link>
					</div>

					<div className="mt-7 grid grid-cols-1 gap-7 md:grid-cols-[190px_1fr]">
						{/* Circle */}

						<div className="flex items-center justify-center">
							<AttendanceRing
								percentage={
									attendancePercentage
								}
								present={
									present
								}
								total={
									activeEmployees
								}
							/>
						</div>

						{/* Details */}

						<div className="space-y-4">
							<AttendanceProgress
								label="Present"
								value={
									present
								}
								total={
									activeEmployees
								}
								icon={
									CheckCircle2
								}
								iconClass="text-emerald-600"
								barClass="bg-emerald-500"
							/>

							<AttendanceProgress
								label="Absent"
								value={
									absent
								}
								total={
									activeEmployees
								}
								icon={
									UserX
								}
								iconClass="text-red-500"
								barClass="bg-red-400"
							/>

							<AttendanceProgress
								label="Late"
								value={
									late
								}
								total={
									activeEmployees
								}
								icon={
									Clock3
								}
								iconClass="text-amber-500"
								barClass="bg-amber-400"
							/>

							<AttendanceProgress
								label="On Leave"
								value={
									onLeave
								}
								total={
									activeEmployees
								}
								icon={
									CalendarDays
								}
								iconClass="text-violet-500"
								barClass="bg-violet-400"
							/>
						</div>
					</div>

					{/* Secondary attendance */}

					<div className="mt-7 grid grid-cols-2 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-4">
						<CompactStat
							label="Half Day"
							value={
								halfDay
							}
						/>

						<CompactStat
							label="Holiday"
							value={
								holiday
							}
						/>

						<CompactStat
							label="Week Off"
							value={
								weekOff
							}
						/>

						<CompactStat
							label="Records"
							value={
								totalAttendanceStatuses ||
								number(
									attendance.total,
								)
							}
						/>
					</div>
				</section>

				{/* ==================================================
				    WORKFORCE
				================================================== */}

				<section className="rounded-[28px] border border-slate-200 bg-[#292929] p-5 text-white shadow-sm sm:p-6 xl:col-span-5">
					<div className="flex items-start justify-between">
						<div>
							<div className="flex items-center gap-2">
								<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10">
									<Users
										size={
											18
										}
										className="text-white"
									/>
								</div>

								<div>
									<h2 className="font-semibold">
										Workforce
									</h2>

									<p className="text-xs text-white/50">
										Employee
										distribution
									</p>
								</div>
							</div>
						</div>

						<Building2
							size={20}
							className="text-white/30"
						/>
					</div>

					<div className="mt-7 flex items-center gap-6">
						<div className="relative flex h-36 w-36 shrink-0 items-center justify-center rounded-full border-[15px] border-white/10">
							<div
								className="absolute inset-[-15px] rounded-full"
								style={{
									background: `conic-gradient(#f7d866 ${activePercentage}%, transparent ${activePercentage}% 100%)`,
									mask:
										"radial-gradient(farthest-side, transparent calc(100% - 15px), #000 0)",
									WebkitMask:
										"radial-gradient(farthest-side, transparent calc(100% - 15px), #000 0)",
								}}
							/>

							<div className="relative text-center">
								<p className="text-3xl font-semibold">
									{
										totalEmployees
									}
								</p>

								<p className="mt-1 text-[10px] uppercase tracking-widest text-white/40">
									Employees
								</p>
							</div>
						</div>

						<div className="min-w-0 flex-1">
							<div className="flex items-center justify-between border-b border-white/10 pb-3">
								<span className="text-sm text-white/60">
									Active
								</span>

								<span className="font-semibold">
									{
										activeEmployees
									}
								</span>
							</div>

							<div className="flex items-center justify-between border-b border-white/10 py-3">
								<span className="text-sm text-white/60">
									Inactive
								</span>

								<span className="font-semibold">
									{
										number(
											employees.inactive,
										)
									}
								</span>
							</div>

							<div className="flex items-center justify-between pt-3">
								<span className="text-sm text-white/60">
									Active Rate
								</span>

								<span className="rounded-full bg-[#f7d866] px-2.5 py-1 text-xs font-semibold text-slate-900">
									{
										activePercentage
									}
									%
								</span>
							</div>
						</div>
					</div>

					<div className="mt-7 h-2 overflow-hidden rounded-full bg-white/10">
						<div
							className="h-full rounded-full bg-[#f7d866] transition-all duration-700"
							style={{
								width: `${activePercentage}%`,
							}}
						/>
					</div>

					<div className="mt-2 flex justify-between text-[11px] text-white/40">
						<span>
							Active workforce
						</span>

						<span>
							{
								inactivePercentage
							}
							% inactive
						</span>
					</div>
				</section>
			</div>

			{/* ==================================================
			    LEAVE + USER ACCOUNTS
			================================================== */}

			<div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
				{/* Leave */}

				<section className="rounded-[28px] border border-slate-200 bg-white p-5 shadow-sm sm:p-6 xl:col-span-8">
					<div className="flex items-center justify-between">
						<div className="flex items-center gap-3">
							<div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#fff7d8]">
								<CalendarDays
									size={
										19
									}
									className="text-slate-800"
								/>
							</div>

							<div>
								<h2 className="font-semibold text-slate-900">
									Leave overview
								</h2>

								<p className="text-xs text-slate-400">
									Request and
									approval activity
								</p>
							</div>
						</div>

						<Link
							to="/leave"
							className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
						>
							<ArrowUpRight
								size={17}
							/>
						</Link>
					</div>

					<div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-[1fr_190px]">
						<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
							<LeaveBox
								label="Pending"
								value={
									leave.pending
								}
								days={
									leave.pendingDays
								}
								icon={
									Clock3
								}
								className="bg-[#fff8df]"
							/>

							<LeaveBox
								label="Approved"
								value={
									leave.approved
								}
								days={
									leave.approvedDays
								}
								icon={
									CheckCircle2
								}
								className="bg-[#eef8f1]"
							/>

							<LeaveBox
								label="Rejected"
								value={
									leave.rejected
								}
								days={
									leave.rejectedDays
								}
								icon={
									XCircle
								}
								className="bg-[#fff0ef]"
							/>

							<LeaveBox
								label="Cancelled"
								value={
									leave.cancelled
								}
								days={
									leave.cancelledDays
								}
								icon={
									XCircle
								}
								className="bg-slate-100"
							/>
						</div>

						<div className="rounded-2xl bg-slate-50 p-4">
							<p className="text-xs text-slate-500">
								Approval rate
							</p>

							<p className="mt-2 text-4xl font-semibold tracking-tight text-slate-900">
								{
									leaveApprovalRate
								}
								%
							</p>

							<div className="mt-4 h-2 overflow-hidden rounded-full bg-slate-200">
								<div
									className="h-full rounded-full bg-slate-900 transition-all duration-500"
									style={{
										width: `${leaveApprovalRate}%`,
									}}
								/>
							</div>

							<div className="mt-5 flex justify-between border-t border-slate-200 pt-4">
								<div>
									<p className="text-[11px] text-slate-400">
										Requests
									</p>

									<p className="mt-1 text-lg font-semibold text-slate-900">
										{
											leave.totalRequests
										}
									</p>
								</div>

								<div className="text-right">
									<p className="text-[11px] text-slate-400">
										Total days
									</p>

									<p className="mt-1 text-lg font-semibold text-slate-900">
										{
											leave.totalDays
										}
									</p>
								</div>
							</div>
						</div>
					</div>

					{/* Leave days */}

					<div className="mt-5 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3">
						<DayItem
							label="Approved Days"
							value={
								leave.approvedDays
							}
							icon={
								CheckCircle2
							}
						/>

						<DayItem
							label="Pending Days"
							value={
								leave.pendingDays
							}
							icon={Clock3}
						/>

						<DayItem
							label="Rejected Days"
							value={
								leave.rejectedDays
							}
							icon={
								XCircle
							}
						/>
					</div>
				</section>

				{/* ==================================================
				    USERS
				================================================== */}

				<section className="rounded-[28px] border border-slate-200 bg-[#f5f3ed] p-5 shadow-sm sm:p-6 xl:col-span-4">
					<div className="flex items-center justify-between">
						<div>
							<div className="flex items-center gap-2">
								<ShieldCheck
									size={
										18
									}
									className="text-slate-700"
								/>

								<h2 className="font-semibold text-slate-900">
									User accounts
								</h2>
							</div>

							<p className="mt-1 text-xs text-slate-500">
								System access
							</p>
						</div>

						<span className="text-2xl font-semibold text-slate-900">
							{
								number(
									users.total,
								)
							}
						</span>
					</div>

					<div className="mt-7">
						<div className="flex items-end justify-between">
							<div>
								<p className="text-xs text-slate-500">
									Account health
								</p>

								<p className="mt-1 text-4xl font-semibold tracking-tight text-slate-900">
									{
										userActivePercentage
									}
									%
								</p>
							</div>

							<Activity
								size={28}
								className="text-slate-400"
							/>
						</div>

						<div className="mt-4 h-3 overflow-hidden rounded-full bg-white">
							<div
								className="h-full rounded-full bg-slate-900 transition-all duration-500"
								style={{
									width: `${userActivePercentage}%`,
								}}
							/>
						</div>
					</div>

					<div className="mt-6 space-y-3">
						<UserRow
							label="Active users"
							value={
								users.active
							}
							icon={
								UserCheck
							}
						/>

						<UserRow
							label="Inactive users"
							value={
								users.inactive
							}
							icon={UserX}
						/>

						<UserRow
							label="Total users"
							value={
								users.total
							}
							icon={
								Users
							}
						/>
					</div>
				</section>
			</div>

			{/* ==================================================
			    QUICK SUMMARY
			================================================== */}

			<section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
				<BottomCard
					icon={UserCheck}
					label="Present"
					value={present}
					description="Today"
				/>

				<BottomCard
					icon={Timer}
					label="Late"
					value={late}
					description="Today"
				/>

				<BottomCard
					icon={CalendarCheck}
					label="Leave Days"
					value={
						leave.totalDays
					}
					description="All requests"
				/>

				<BottomCard
					icon={ShieldCheck}
					label="Active Users"
					value={
						users.active
					}
					description="System accounts"
				/>
			</section>

			{/* ==================================================
			    FOOTER
			================================================== */}

			<div className="flex flex-col gap-2 border-t border-slate-200 pt-3 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
				<p>
					HRMS Workforce Dashboard
				</p>

				<p>
					Last checked {formattedTime}
				</p>
			</div>
		</div>
	);
};

/* ============================================================
   HERO STAT
============================================================ */

const HeroStat = ({
	label,
	value,
	icon: Icon,
	accent = false,
}) => {
	return (
		<div
			className={[
				"rounded-2xl border px-4 py-3 backdrop-blur",
				accent
					? "border-slate-900 bg-slate-900 text-white"
					: "border-white/80 bg-white/65 text-slate-900",
			].join(" ")}
		>
			<div className="flex items-center justify-between gap-3">
				<div>
					<p
						className={
							accent
								? "text-[11px] text-white/60"
								: "text-[11px] text-slate-500"
						}
					>
						{label}
					</p>

					<p className="mt-1 text-2xl font-semibold tracking-tight">
						{value}
					</p>
				</div>

				<Icon
					size={18}
					className={
						accent
							? "text-[#f7d866]"
							: "text-slate-400"
					}
				/>
			</div>
		</div>
	);
};

/* ============================================================
   ATTENDANCE RING
============================================================ */

const AttendanceRing = ({
	percentage,
	present,
	total,
}) => {
	return (
		<div
			className="relative flex h-44 w-44 items-center justify-center rounded-full"
			style={{
				background: `conic-gradient(#252525 ${percentage}%, #f1f1ed ${percentage}% 100%)`,
			}}
		>
			<div className="flex h-32 w-32 flex-col items-center justify-center rounded-full bg-white">
				<p className="text-3xl font-semibold tracking-tight text-slate-900">
					{percentage}%
				</p>

				<p className="mt-1 text-[10px] font-medium uppercase tracking-widest text-slate-400">
					Attendance
				</p>

				<p className="mt-2 text-xs text-slate-500">
					{present}/{total}
				</p>
			</div>
		</div>
	);
};

/* ============================================================
   ATTENDANCE PROGRESS
============================================================ */

const AttendanceProgress = ({
	label,
	value,
	total,
	icon: Icon,
	iconClass,
	barClass,
}) => {
	const percentage =
		total > 0
			? Math.min(
					100,
					Math.round(
						(value / total) *
							100,
					),
			  )
			: 0;

	return (
		<div>
			<div className="mb-2 flex items-center justify-between">
				<div className="flex items-center gap-2">
					<Icon
						size={16}
						className={
							iconClass
						}
					/>

					<span className="text-sm font-medium text-slate-700">
						{label}
					</span>
				</div>

				<div>
					<span className="text-sm font-semibold text-slate-900">
						{value}
					</span>

					<span className="ml-1 text-xs text-slate-400">
						{percentage}%
					</span>
				</div>
			</div>

			<div className="h-2 overflow-hidden rounded-full bg-slate-100">
				<div
					className={`h-full rounded-full transition-all duration-500 ${barClass}`}
					style={{
						width: `${percentage}%`,
					}}
				/>
			</div>
		</div>
	);
};

/* ============================================================
   COMPACT STAT
============================================================ */

const CompactStat = ({
	label,
	value,
}) => {
	return (
		<div className="rounded-xl bg-slate-50 px-3 py-3">
			<p className="text-[11px] text-slate-400">
				{label}
			</p>

			<p className="mt-1 text-lg font-semibold text-slate-900">
				{value}
			</p>
		</div>
	);
};

/* ============================================================
   LEAVE BOX
============================================================ */

const LeaveBox = ({
	label,
	value,
	days,
	icon: Icon,
	className,
}) => {
	return (
		<div
			className={`rounded-2xl p-4 ${className}`}
		>
			<div className="flex items-start justify-between">
				<p className="text-xs font-medium text-slate-600">
					{label}
				</p>

				<Icon
					size={16}
					className="text-slate-500"
				/>
			</div>

			<p className="mt-5 text-2xl font-semibold tracking-tight text-slate-900">
				{value}
			</p>

			{days !== null &&
				days !== undefined && (
					<p className="mt-1 text-[11px] text-slate-400">
						{days} day
						{number(
							days,
						) === 1
							? ""
							: "s"}
					</p>
				)}
		</div>
	);
};

/* ============================================================
   DAY ITEM
============================================================ */

const DayItem = ({
	label,
	value,
	icon: Icon,
}) => {
	return (
		<div className="flex items-center justify-between rounded-xl bg-slate-50 px-4 py-3">
			<div className="flex items-center gap-2">
				<Icon
					size={16}
					className="text-slate-500"
				/>

				<span className="text-xs text-slate-500">
					{label}
				</span>
			</div>

			<span className="font-semibold text-slate-900">
				{value}
			</span>
		</div>
	);
};

/* ============================================================
   USER ROW
============================================================ */

const UserRow = ({
	label,
	value,
	icon: Icon,
}) => {
	return (
		<div className="flex items-center justify-between rounded-xl bg-white/70 px-4 py-3">
			<div className="flex items-center gap-2.5">
				<Icon
					size={16}
					className="text-slate-500"
				/>

				<span className="text-xs font-medium text-slate-600">
					{label}
				</span>
			</div>

			<span className="text-sm font-semibold text-slate-900">
				{value}
			</span>
		</div>
	);
};

/* ============================================================
   BOTTOM CARD
============================================================ */

const BottomCard = ({
	icon: Icon,
	label,
	value,
	description,
}) => {
	return (
		<div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
			<div className="flex items-center justify-between">
				<div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-100">
					<Icon
						size={17}
						className="text-slate-600"
					/>
				</div>

				<span className="text-xl font-semibold text-slate-900">
					{value}
				</span>
			</div>

			<p className="mt-4 text-sm font-medium text-slate-700">
				{label}
			</p>

			<p className="mt-0.5 text-[11px] text-slate-400">
				{description}
			</p>
		</div>
	);
};

/* ============================================================
   SKELETON
============================================================ */

const DashboardSkeleton = () => {
	return (
		<div className="space-y-5">
			{/* Hero */}

			<div className="h-[330px] animate-pulse rounded-[30px] bg-slate-200" />

			{/* Main */}

			<div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
				<div className="h-[470px] animate-pulse rounded-[28px] bg-slate-200 xl:col-span-7" />

				<div className="h-[470px] animate-pulse rounded-[28px] bg-slate-200 xl:col-span-5" />
			</div>

			{/* Leave */}

			<div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
				<div className="h-[350px] animate-pulse rounded-[28px] bg-slate-200 xl:col-span-8" />

				<div className="h-[350px] animate-pulse rounded-[28px] bg-slate-200 xl:col-span-4" />
			</div>

			{/* Bottom */}

			<div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
				{Array.from({
					length: 4,
				}).map((_, index) => (
					<div
						key={index}
						className="h-32 animate-pulse rounded-2xl bg-slate-200"
					/>
				))}
			</div>
		</div>
	);
};

export default Dashboard;