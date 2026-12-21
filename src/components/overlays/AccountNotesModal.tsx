import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../../firebase';
import { useFirebase } from '../../context/FirebaseContext';
import { useModalFocusTrap } from '../../hooks/useModalFocusTrap';
import { STRATA_EASE_ENTER, STRATA_EASE_EXIT } from '../../utils/motion';
import { Button } from '../ui/Button';

interface AccountNotesModalProps {
  open: boolean;
  onClose: () => void;
}

type SubsystemKey = 'enclosure' | 'carousel' | 'sensor-hub' | 'trapdoor' | 'drive' | 'general';
type NoteStatus = 'open' | 'reviewed' | 'resolved';

interface ReviewNote {
  id: string;
  ownerId: string;
  subsystem: SubsystemKey;
  title: string;
  body: string;
  status: NoteStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

const SUBSYSTEM_OPTIONS: { value: SubsystemKey; label: string }[] = [
  { value: 'enclosure', label: 'Hexagonal Enclosure' },
  { value: 'carousel', label: 'Four-Bin Carousel' },
  { value: 'sensor-hub', label: 'Fixed Sensor Hub' },
  { value: 'trapdoor', label: 'Trapdoor Mechanism' },
  { value: 'drive', label: 'Drive & Shaft Assembly' },
  { value: 'general', label: 'General WS-01A' },
];

const STATUS_LABELS: Record<NoteStatus, string> = {
  open: 'OPEN',
  reviewed: 'REVIEWED',
  resolved: 'RESOLVED',
};

const SUBSYSTEM_LABEL_MAP = new Map<SubsystemKey, string>(
  SUBSYSTEM_OPTIONS.map((opt) => [opt.value, opt.label])
);

function generateNoteId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID().replace(/[^a-zA-Z0-9_-]/g, '');
  }
  return `note_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export const AccountNotesModal: React.FC<AccountNotesModalProps> = ({ open, onClose }) => {
  const { user, authReady, profileReady, authBusy, authError, signIn, signOut, clearAuthError } =
    useFirebase();
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const [notes, setNotes] = useState<ReviewNote[]>([]);
  const [notesLoading, setNotesLoading] = useState(false);
  const [notesError, setNotesError] = useState<string | null>(null);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [subsystem, setSubsystem] = useState<SubsystemKey>('enclosure');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [busyNoteId, setBusyNoteId] = useState<string | null>(null);

  useModalFocusTrap(open, dialogRef);

  const uid = user?.uid;
  const isVerified = Boolean(user?.emailVerified);

  useEffect(() => {
    if (!open || !authReady || !uid || !isVerified || !profileReady) {
      if (!uid) setNotes([]);
      return;
    }

    setNotesLoading(true);
    setNotesError(null);
    const notesPath = `users/${uid}/reviewNotes`;
    const liveQuery = query(
      collection(db, notesPath),
      where('ownerId', '==', uid),
      limit(50)
    );

    const unsubscribe = onSnapshot(
      liveQuery,
      (snapshot) => {
        const items: ReviewNote[] = snapshot.docs.map((d) => {
          const data = d.data() as Omit<ReviewNote, 'id'> & { id?: string };
          return {
            id: d.id,
            ownerId: data.ownerId,
            subsystem: data.subsystem,
            title: data.title,
            body: data.body,
            status: data.status,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
          };
        });
        items.sort((a, b) => {
          const ta = a.updatedAt ? a.updatedAt.toMillis() : Number.MAX_SAFE_INTEGER;
          const tb = b.updatedAt ? b.updatedAt.toMillis() : Number.MAX_SAFE_INTEGER;
          return tb - ta;
        });
        setNotes(items);
        setNotesLoading(false);
      },
      (error) => {
        setNotesLoading(false);
        setNotesError('Unable to load your saved review notes right now.');
        try {
          handleFirestoreError(error, OperationType.LIST, notesPath);
        } catch {
          // Error already logged as structured FirestoreErrorInfo
        }
      }
    );

    return unsubscribe;
  }, [open, authReady, uid, isVerified, profileReady]);

  const handleClose = () => {
    if (saving || authBusy) return;
    clearAuthError();
    setFormError(null);
    onClose();
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uid || !isVerified || !profileReady || saving) return;

    const cleanTitle = title.trim();
    const cleanBody = body.trim();
    if (!cleanTitle || cleanTitle.length > 120) {
      setFormError('Enter a note title between 1 and 120 characters.');
      return;
    }
    if (!cleanBody || cleanBody.length > 1000) {
      setFormError('Enter note details between 1 and 1,000 characters.');
      return;
    }

    setSaving(true);
    setFormError(null);
    const noteId = generateNoteId();
    const notePath = `users/${uid}/reviewNotes/${noteId}`;

    try {
      await setDoc(doc(db, 'users', uid, 'reviewNotes', noteId), {
        id: noteId,
        ownerId: uid,
        subsystem,
        title: cleanTitle,
        body: cleanBody,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setBody('');
    } catch (error) {
      setFormError('Unable to save this note. Please try again.');
      try {
        handleFirestoreError(error, OperationType.CREATE, notePath);
      } catch {
        // Structured error already logged
      }
    } finally {
      setSaving(false);
    }
  };

  const handleAdvanceStatus = async (note: ReviewNote, nextStatus: NoteStatus) => {
    if (!uid || !isVerified || note.status === 'resolved' || busyNoteId) return;
    setBusyNoteId(note.id);
    setNotesError(null);
    const notePath = `users/${uid}/reviewNotes/${note.id}`;
    try {
      await updateDoc(doc(db, 'users', uid, 'reviewNotes', note.id), {
        status: nextStatus,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      setNotesError('Unable to update note status.');
      try {
        handleFirestoreError(error, OperationType.UPDATE, notePath);
      } catch {
        // Structured error already logged
      }
    } finally {
      setBusyNoteId(null);
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!uid || !isVerified || busyNoteId) return;
    setBusyNoteId(noteId);
    setNotesError(null);
    const notePath = `users/${uid}/reviewNotes/${noteId}`;
    try {
      await deleteDoc(doc(db, 'users', uid, 'reviewNotes', noteId));
    } catch (error) {
      setNotesError('Unable to delete this note.');
      try {
        handleFirestoreError(error, OperationType.DELETE, notePath);
      } catch {
        // Structured error already logged
      }
    } finally {
      setBusyNoteId(null);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label="Private WS-01A review notes"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16, ease: STRATA_EASE_ENTER }}
          className="fixed inset-0 z-50 flex items-center justify-center p-unit-3 sm:p-unit-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-primary-background/80 backdrop-blur-sm overflow-y-auto"
          onClick={handleClose}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            onClick={(e) => e.stopPropagation()}
            initial={{ opacity: 0, scale: 0.985, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{
              opacity: 0,
              scale: 0.985,
              y: 6,
              transition: { duration: 0.15, ease: STRATA_EASE_EXIT },
            }}
            transition={{ duration: 0.24, ease: STRATA_EASE_ENTER }}
            className="my-auto w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[calc(100dvh-2rem)] flex flex-col rounded-md bg-secondary-background border border-white/[0.12] shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)] overflow-hidden focus:outline-none"
          >
            <header className="px-unit-4 sm:px-unit-6 py-unit-4 shrink-0 border-b border-white/[0.08] flex items-center justify-between gap-unit-3 bg-primary-background/60">
              <div className="min-w-0">
                <span className="font-mono text-label-sm uppercase text-primary block">
                  PRIVATE WORKSPACE · WS-01A
                </span>
                <h2 className="font-headline text-title-md sm:text-title-lg text-primary-text">
                  Engineering Review Notes
                </h2>
              </div>
              <button
                type="button"
                onClick={handleClose}
                disabled={saving || authBusy}
                aria-label="Close review notes dialog"
                className="group/close inline-flex items-center justify-center w-11 h-11 sm:w-9 sm:h-9 shrink-0 rounded-sm bg-elevated-surface border border-white/[0.08] text-secondary-text hover:-translate-y-[1px] hover:scale-[1.04] hover:text-primary-text hover:border-primary/40 hover:bg-surface-container-high active:translate-y-0 active:scale-[0.93] disabled:opacity-45 transition-all duration-150 ease-[cubic-bezier(0.16,1,0.3,1)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
              >
                <span
                  className="material-symbols-outlined text-[20px] transition-transform duration-200 group-hover/close:rotate-90"
                  aria-hidden="true"
                >
                  close
                </span>
              </button>
            </header>

            <div className="p-unit-4 sm:p-unit-6 space-y-unit-5 overflow-y-auto overscroll-contain">
              {authError && (
                <div
                  role="alert"
                  className="p-unit-3 rounded-sm bg-error/10 border border-error/45 flex items-start gap-unit-2"
                >
                  <span
                    className="material-symbols-outlined text-[18px] text-error shrink-0 mt-0.5"
                    aria-hidden="true"
                  >
                    error
                  </span>
                  <p className="font-body text-body-md text-error">{authError}</p>
                </div>
              )}

              {!authReady ? (
                <p className="font-body text-body-md text-secondary-text py-unit-6 text-center">
                  Checking account session…
                </p>
              ) : !user ? (
                <div className="py-unit-6 px-unit-4 rounded-md bg-elevated-surface border border-white/[0.08] space-y-unit-4 text-center">
                  <span
                    className="material-symbols-outlined text-[28px] text-primary"
                    aria-hidden="true"
                  >
                    lock
                  </span>
                  <div className="space-y-unit-2 max-w-md mx-auto">
                    <h3 className="font-headline text-title-md text-primary-text">
                      Sign in to save private notes
                    </h3>
                    <p className="font-body text-body-md text-secondary-text">
                      Notes are stored privately under your Google account and are never visible to
                      other visitors.
                    </p>
                  </div>
                  <div className="pt-unit-2 flex justify-center">
                    <Button
                      variant="primary"
                      isLoading={authBusy}
                      disabled={authBusy}
                      onClick={() => void signIn()}
                      className="h-11 px-unit-6"
                    >
                      <span>{authBusy ? 'Signing in…' : 'Continue with Google'}</span>
                    </Button>
                  </div>
                </div>
              ) : !isVerified ? (
                <div className="p-unit-4 rounded-md bg-elevated-surface border border-error/40 space-y-unit-3">
                  <p className="font-body text-body-md text-primary-text">
                    A verified email address is required to save private review notes.
                  </p>
                  <Button variant="secondary" onClick={() => void signOut()} disabled={authBusy}>
                    Sign out
                  </Button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-unit-3 pb-unit-4 border-b border-white/[0.08]">
                    <div className="min-w-0">
                      <span className="font-body text-label-lg text-primary-text block truncate">
                        {user.displayName || 'Authenticated reviewer'}
                      </span>
                      <span className="font-mono text-label-sm text-secondary-text block truncate">
                        {user.email}
                      </span>
                    </div>
                    <Button
                      variant="tertiary"
                      onClick={() => void signOut()}
                      disabled={authBusy}
                      className="h-9 px-unit-3"
                    >
                      Sign out
                    </Button>
                  </div>

                  <form onSubmit={(e) => void handleCreateNote(e)} className="space-y-unit-3">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-unit-3">
                      <label className="sm:col-span-2 flex flex-col gap-1.5">
                        <span className="font-body text-label-sm text-secondary-text uppercase">
                          Note title
                        </span>
                        <input
                          type="text"
                          value={title}
                          onChange={(e) => {
                            setTitle(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          maxLength={120}
                          disabled={saving || !profileReady}
                          placeholder="e.g., Check trapdoor hinge clearance"
                          className="w-full min-h-[42px] sm:min-h-[40px] rounded-sm bg-primary-background border border-white/[0.12] px-unit-3 text-[16px] sm:text-body-md text-primary-text placeholder:text-secondary-text/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 disabled:opacity-60"
                        />
                      </label>
                      <label className="flex flex-col gap-1.5">
                        <span className="font-body text-label-sm text-secondary-text uppercase">
                          Subsystem
                        </span>
                        <select
                          value={subsystem}
                          onChange={(e) => setSubsystem(e.target.value as SubsystemKey)}
                          disabled={saving || !profileReady}
                          className="w-full min-h-[42px] sm:min-h-[40px] rounded-sm bg-primary-background border border-white/[0.12] px-unit-3 text-[16px] sm:text-body-md text-primary-text focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 disabled:opacity-60"
                        >
                          {SUBSYSTEM_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <label className="flex flex-col gap-1.5">
                      <span className="font-body text-label-sm text-secondary-text uppercase">
                        Observation
                      </span>
                      <textarea
                        rows={3}
                        value={body}
                        onChange={(e) => {
                          setBody(e.target.value);
                          if (formError) setFormError(null);
                        }}
                        maxLength={1000}
                        disabled={saving || !profileReady}
                        placeholder="Record design questions, tolerances, or verification items…"
                        className="w-full rounded-sm bg-primary-background border border-white/[0.12] px-unit-3 py-2 text-[16px] sm:text-body-md text-primary-text placeholder:text-secondary-text/70 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/25 disabled:opacity-60 resize-y"
                      />
                    </label>

                    {formError && (
                      <p role="alert" className="font-body text-body-md text-error">
                        {formError}
                      </p>
                    )}

                    <div className="flex justify-end">
                      <Button
                        type="submit"
                        variant="primary"
                        isLoading={saving}
                        disabled={saving || !profileReady}
                        className="h-10 px-unit-5"
                      >
                        <span>{saving ? 'Saving…' : 'Save note'}</span>
                      </Button>
                    </div>
                  </form>

                  <section className="pt-unit-4 border-t border-white/[0.08] space-y-unit-3">
                    <div className="flex items-center justify-between">
                      <h3 className="font-mono text-label-sm uppercase text-secondary-text">
                        Saved notes ({notes.length})
                      </h3>
                    </div>

                    {notesError && (
                      <p role="alert" className="font-body text-body-md text-error">
                        {notesError}
                      </p>
                    )}

                    {notesLoading ? (
                      <p className="font-body text-body-md text-secondary-text py-unit-4">
                        Loading saved notes…
                      </p>
                    ) : notes.length === 0 ? (
                      <p className="font-body text-body-md text-secondary-text py-unit-4 border border-dashed border-white/[0.1] rounded-sm text-center">
                        No saved notes yet. Add an observation above to store it privately.
                      </p>
                    ) : (
                      <ul className="space-y-unit-3">
                        {notes.map((note) => {
                          const isBusy = busyNoteId === note.id;
                          const isResolved = note.status === 'resolved';
                          return (
                            <li
                              key={note.id}
                              className="p-unit-4 rounded-sm bg-elevated-surface border border-white/[0.08] space-y-unit-2"
                            >
                              <div className="flex flex-wrap items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <span className="font-mono text-label-sm text-primary block">
                                    {SUBSYSTEM_LABEL_MAP.get(note.subsystem) ?? note.subsystem}
                                  </span>
                                  <h4 className="font-headline text-title-sm text-primary-text">
                                    {note.title}
                                  </h4>
                                </div>
                                <span
                                  className={`font-mono text-label-sm uppercase shrink-0 ${
                                    isResolved
                                      ? 'text-success'
                                      : note.status === 'reviewed'
                                        ? 'text-primary'
                                        : 'text-secondary-text'
                                  }`}
                                >
                                  {STATUS_LABELS[note.status]}
                                </span>
                              </div>
                              <p className="font-body text-body-md text-secondary-text whitespace-pre-wrap break-words">
                                {note.body}
                              </p>
                              <div className="pt-unit-2 border-t border-white/[0.06] flex flex-wrap items-center justify-end gap-unit-2">
                                {!isResolved && note.status === 'open' && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleAdvanceStatus(note, 'reviewed')}
                                    className="px-unit-3 h-9 sm:h-8 rounded-sm border border-white/[0.12] text-label-sm font-mono text-secondary-text hover:text-primary-text hover:border-primary/40 disabled:opacity-50 transition-colors"
                                  >
                                    Mark reviewed
                                  </button>
                                )}
                                {!isResolved && (
                                  <button
                                    type="button"
                                    disabled={isBusy}
                                    onClick={() => void handleAdvanceStatus(note, 'resolved')}
                                    className="px-unit-3 h-9 sm:h-8 rounded-sm border border-success/35 text-label-sm font-mono text-success hover:bg-success/10 disabled:opacity-50 transition-colors"
                                  >
                                    Resolve & lock
                                  </button>
                                )}
                                <button
                                  type="button"
                                  disabled={isBusy}
                                  onClick={() => void handleDeleteNote(note.id)}
                                  className="px-unit-3 h-9 sm:h-8 rounded-sm border border-error/30 text-label-sm font-mono text-error hover:bg-error/10 disabled:opacity-50 transition-colors"
                                >
                                  Delete
                                </button>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </section>
                </>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
