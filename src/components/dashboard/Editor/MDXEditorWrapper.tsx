import * as React from 'react';

const EditorLazy = React.lazy(() => import('./MDXEditor'));

interface MDXEditorWrapperProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}

export function MDXEditorWrapper({ value, onChange, disabled }: MDXEditorWrapperProps) {
  const [mounted, setMounted] = React.useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className="w-full h-[350px] border rounded-lg bg-muted/20 animate-pulse flex items-center justify-center text-xs text-muted-foreground">
        Memuat MDX Rich Editor...
      </div>
    );
  }

  return (
    <React.Suspense
      fallback={
        <div className="w-full h-[350px] border rounded-lg bg-muted/20 flex items-center justify-center text-xs text-muted-foreground">
          Memuat Editor...
        </div>
      }
    >
      <EditorLazy markdown={value} onChange={onChange} readOnly={disabled} />
    </React.Suspense>
  );
}
