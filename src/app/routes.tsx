import { createBrowserRouter } from 'react-router';
import { Layout } from './components/layout';
import { Home } from './pages/home';
import { Analyze } from './pages/analyze';
import { Reports } from './pages/historic';
import { About } from './pages/about';
import { Login } from './pages/login';
import { Signup } from './pages/signup';
import { Settings } from './pages/settings';
import { NotFound } from './pages/not-found';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Login />,
  },
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/signup',
    element: <Signup />,
  },
  {
    path: '/home',
    element: (
      <Layout>
        <Home />
      </Layout>
    ),
  },
  {
    path: '/analyze',
    element: (
      <Layout>
        <Analyze />
      </Layout>
    ),
  },
  {
    path: '/reports',
    element: (
      <Layout>
        <Reports />
      </Layout>
    ),
  },
  {
    path: '/about',
    element: (
      <Layout>
        <About />
      </Layout>
    ),
  },
  {
    path: '/settings',
    element: (
      <Layout>
        <Settings />
      </Layout>
    ),
  },
  {
    path: '*',
    element: (
      <Layout>
        <NotFound />
      </Layout>
    ),
  },
]);