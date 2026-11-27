import { Link } from "react-router-dom";

export default function NotFound() {
	return (
		<div className="flex min-h-screen items-center justify-center bg-gray-50 px-6">
			<div className="w-full max-w-md text-center">
				<p className="text-8xl font-bold tracking-tight text-gray-900">404</p>

				<h1 className="mt-6 text-3xl font-semibold text-gray-900">Page not found</h1>

				<p className="mt-3 text-base leading-7 text-gray-600">
					Sorry, we couldn’t find the page you’re looking for. The page may have been
					moved or doesn’t exist.
				</p>

				<div className="mt-8 flex items-center justify-center gap-3">
					<Link
						to="/"
						className="rounded-lg bg-gray-900 px-5 py-2.5 text-sm font-medium
              text-white transition hover:bg-gray-800
              focus:outline-none focus:ring-2 focus:ring-gray-900 focus:ring-offset-2"
					>
						Go to home
					</Link>

					<Link
						type="button"
						onClick={() => window.history.back()}
						className="rounded-lg border border-gray-300 bg-white px-5 py-2.5
              text-sm font-medium text-gray-700 transition hover:bg-gray-50
              focus:outline-none focus:ring-2 focus:ring-gray-300 focus:ring-offset-2"
					>
						Go back
					</Link>
				</div>
			</div>
		</div>
	);
}
