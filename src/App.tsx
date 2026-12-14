import { Suspense, lazy, useEffect } from 'react';
import { createBrowserRouter, Navigate, RouterProvider, Outlet } from 'react-router-dom';
import { ContentProvider } from '@/content/ContentProvider';
import { useProgress } from '@/lib/progress';
import { AppShell } from '@/components/AppShell';
import { ToastHost } from '@/components/ui';
import { Onboarding } from '@/screens/Onboarding';
import { Today } from '@/screens/Today';
import { Learn } from '@/screens/Learn';
import { Words } from '@/screens/Words';
import { Entry } from '@/screens/Entry';
import { Me } from '@/screens/Me';
import { Speak, Watch } from '@/screens/Placeholders';
import { LessonRoute, ReviewRoute } from '@/features/lesson/LessonPlayer';
// Content tools load separately so learners never download them.
const Studio = lazy(() => import('@/studio/Studio').then((m) => ({ default: m.Studio })));
const StudioHome = lazy(() => import('@/studio/Studio').then((m) => ({ default: m.StudioHome })));
const LexiconEditor = lazy(() => import('@/studio/LexiconEditor').then((m) => ({ default: m.LexiconEditor })));
const RecordingStation = lazy(() => import('@/studio/RecordingStation').then((m) => ({ default: m.RecordingStation })));

function Settings() {
  const { settings } = useProgress();
  useEffect(() => {
    document.documentElement.classList.toggle('dark', settings.dark);
    document.documentElement.classList.toggle('reduce-motion', settings.reduceMotion);
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', settings.dark ? '#171412' : '#F7F2EA');
  }, [settings.dark, settings.reduceMotion]);
  return <Outlet />;
}

function RequireOnboarding() {
  const { onboarded } = useProgress();
  return onboarded ? <Outlet /> : <Navigate to="/welcome" replace />;
}

const router = createBrowserRouter([
  {
    element: <Settings />,
    children: [
      { path: '/welcome', element: <Onboarding /> },
      {
        element: <RequireOnboarding />,
        children: [
          {
            element: <AppShell />,
            children: [
              { path: '/', element: <Today /> },
              { path: '/learn', element: <Learn /> },
              { path: '/learn/words', element: <Words /> },
              { path: '/words/:id', element: <Entry /> },
              { path: '/watch', element: <Watch /> },
              { path: '/speak', element: <Speak /> },
              { path: '/me', element: <Me /> }
            ]
          },
          { path: '/lesson/:id', element: <LessonRoute /> },
          { path: '/review', element: <ReviewRoute /> }
        ]
      },
      {
        path: '/studio',
        element: <Suspense fallback={<div className="boot"><div className="skel skel--title" /></div>}><Studio /></Suspense>,
        children: [
          { index: true, element: <StudioHome /> },
          { path: 'lexicon', element: <LexiconEditor /> },
          { path: 'record', element: <RecordingStation /> }
        ]
      },
      { path: '*', element: <Navigate to="/" replace /> }
    ]
  }
]);

export function App() {
  return (
    <ContentProvider>
      <RouterProvider router={router} />
      <ToastHost />
    </ContentProvider>
  );
}
