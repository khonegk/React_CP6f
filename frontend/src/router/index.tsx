import { createBrowserRouter } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { PrivateRoute } from '../components/PrivateRoute';
import { EntriesPage } from '../pages/EntriesPage';
import { EntryDetailsPage } from '../pages/EntryDetailsPage';
import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/LoginPage';
import { NotFoundPage } from '../pages/NotFoundPage';

export const router = createBrowserRouter([
    {
        path: '/',
        element: <Layout />,
        children: [
            { index: true, element: <HomePage /> },
            { path: 'login', element: <LoginPage /> },
            {
                element: <PrivateRoute />,
                children: [
                    { path: 'entries', element: <EntriesPage /> },
                    { path: 'entries/:id', element: <EntryDetailsPage /> },
                ],
            },
            { path: '*', element: <NotFoundPage /> },
        ],
    },
]);