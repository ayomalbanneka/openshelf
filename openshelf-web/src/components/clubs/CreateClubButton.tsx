'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import { getErrorMessage } from '@/lib/errors';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Sheet } from '@/components/ui/Sheet';
import { Alert } from '@/components/ui/Alert';
import { Field, Input, Textarea, Checkbox } from '@/components/ui/Field';

export function CreateClubButton() {
  const { user } = useAuthStore();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [nameError, setNameError] = useState('');

  if (!user) {
    return (
      <ButtonLink href="/login?next=/clubs" variant="secondary">
        Start a club
      </ButtonLink>
    );
  }

  const close = () => {
    setOpen(false);
    setError('');
    setNameError('');
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setNameError('Give the club a name.');
      document.getElementById('club-name')?.focus();
      return;
    }
    setBusy(true);
    setError('');
    try {
      const club = await api.clubs.create({
        name: name.trim(),
        description: description.trim(),
        isPublic,
      });
      router.push(`/clubs/${club.slug}`);
    } catch (err) {
      setError(getErrorMessage(err, "Couldn't create the club. Try again."));
      setBusy(false);
    }
  };

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <Plus className="size-4" aria-hidden />
        Start a club
      </Button>
      <Sheet
        open={open}
        onClose={close}
        title="Start a club"
        placement="center"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button type="submit" form="create-club" disabled={busy}>
              {busy ? 'Creating…' : 'Create club'}
            </Button>
          </div>
        }
      >
        <form id="create-club" noValidate onSubmit={submit} className="flex flex-col gap-4">
          {error && <Alert tone="error">{error}</Alert>}
          <Field label="Name" id="club-name" error={nameError}>
            <Input
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (nameError) setNameError('');
              }}
              maxLength={80}
              autoComplete="off"
            />
          </Field>
          <Field
            label="What it's for"
            id="club-desc"
            optional
            hint="A sentence is enough. It shows in the club list."
          >
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </Field>
          <Checkbox
            id="club-public"
            checked={isPublic}
            onChange={(e) => setIsPublic(e.target.checked)}
            label="Public"
            description="Anyone can find and join it. Turn off to make it invite-only."
          />
        </form>
      </Sheet>
    </>
  );
}
