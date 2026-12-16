import React from 'react'
import { Link } from 'react-router';

function NotFoundPage() {
    return (
    <div>
        <h1>Page Not Found</h1>
        <p>The page you are looking for does not exist.</p>
        <Link to="/">Back to Home</Link>
    </div>
    );
}

export default NotFoundPage;
