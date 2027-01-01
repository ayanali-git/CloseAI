"use client";

import { LoadingButtonLabel } from "@/components/ui/button";
import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { SettingsRow } from "@/components/modals/settings/settings-modal";
import {
  getPersonalization,
  setPersonalization,
  type PersonalizationPrefs,
} from "@/lib/user-preferences";
import { useAuth } from "@/hooks/use-auth";
import { useModalTheme } from "@/hooks/use-modal-theme";
import {
  DictationButton,
  useDictation,
  useTextareaScrollMask,
} from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import toast from "@/lib/toast";

export function PersonalizationPanel() {
  const { user, loading } = useAuth();
  const { isGuest } = useModalTheme();
  const [mounted, setMounted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [prefs, setPrefs] = useState<PersonalizationPrefs>({
    nickname: "",
    occupation: "",
    customInstructions: "",
    enableMemory: true,
  });
  const [saved, setSaved] = useState<PersonalizationPrefs | null>(null);
  const instructionsRef = useRef<HTMLTextAreaElement>(null);
  const { scrollMaskClass, updateScrollMask } = useTextareaScrollMask(
    instructionsRef,
    [prefs.customInstructions, mounted]
  );
  const { isListening, dictationEnabled, toggleDictation, stopDictation } =
    useDictation({
      value: prefs.customInstructions,
      onChange: (next) =>
        setPrefs((prev) => ({ ...prev, customInstructions: next })),
      disabled: !mounted || saving,
    });

  useEffect(() => {
    const next = getPersonalization();
    setPrefs(next);
    setSaved(next);
    setMounted(true);
  }, []);

  const dirty =
    saved &&
    (prefs.nickname !== saved.nickname ||
      prefs.occupation !== saved.occupation ||
      prefs.customInstructions !== saved.customInstructions ||
      prefs.enableMemory !== saved.enableMemory);

  const handleSave = () => {
    stopDictation();
    setSaving(true);
    setPersonalization({
      nickname: prefs.nickname.trim(),
      occupation: prefs.occupation.trim(),
      customInstructions: prefs.customInstructions.trim(),
      enableMemory: prefs.enableMemory,
    });
    const next = getPersonalization();
    setPrefs(next);
    setSaved(next);
    toast.success("Personalization saved");
    setSaving(false);
  };

  if (!mounted) {
    return (
      <div className="space-y-3 pt-2">
        <div className="h-10 rounded-xl bg-secondary dark:bg-neutral-800/80 animate-pulse" />
        <div className="h-10 rounded-xl bg-secondary dark:bg-neutral-800/60 animate-pulse" />
        <div className="h-28 rounded-xl bg-secondary dark:bg-neutral-800/50 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground leading-relaxed">
        Customize how CloseAI talks with you. These details stay on this device.
      </p>

      <div className="space-y-2">
        <Label htmlFor="nickname">What should CloseAI call you?</Label>
        <Input
          id="nickname"
          value={prefs.nickname}
          onChange={(e) => setPrefs({ ...prefs, nickname: e.target.value })}
          placeholder="Nickname"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="occupation">What do you do?</Label>
        <Input
          id="occupation"
          value={prefs.occupation}
          onChange={(e) => setPrefs({ ...prefs, occupation: e.target.value })}
          placeholder="Occupation"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="instructions">Custom instructions</Label>
        <div
          className={cn(
            "flex flex-col w-full rounded-2xl rounded-br-[4px] border border-input bg-secondary resize-y overflow-hidden min-h-[140px] max-h-[260px] transition-colors",
            isGuest
              ? "border-border/80 dark:border-white/10"
              : "border-border/80 dark:border-none"
          )}
        >
          <textarea
            ref={instructionsRef}
            id="instructions"
            value={prefs.customInstructions}
            onChange={(e) =>
              setPrefs({ ...prefs, customInstructions: e.target.value })
            }
            onScroll={updateScrollMask}
            placeholder="Anything CloseAI should know about you or how you like replies."
            rows={3}
            className={cn(
              "w-full flex-1 min-h-[76px] p-3 pb-1 bg-transparent text-base placeholder:text-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-60 resize-none border-0",
              scrollMaskClass
            )}
          />
          {dictationEnabled && (
            <div className="flex items-center justify-end px-3 pb-3 pt-1 shrink-0">
              <DictationButton
                isListening={isListening}
                onToggle={toggleDictation}
                disabled={!mounted || saving}
                size="lg"
                tone="surface"
                preserveFocus
              />
            </div>
          )}
        </div>
      </div>

      <SettingsRow
        label="Reference saved memories"
        description="Let CloseAI use details you save between chats."
      >
        <Switch
          checked={prefs.enableMemory}
          onCheckedChange={(checked) =>
            setPrefs({ ...prefs, enableMemory: checked })
          }
        />
      </SettingsRow>

      <button
        type="button"
        onClick={handleSave}
        disabled={saving || !dirty}
        className="w-full h-10 rounded-full bg-foreground text-background font-medium text-sm hover:opacity-90 active:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black dark:focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-[#101010] disabled:opacity-60 disabled:hover:opacity-60 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center transition-colors select-none"
      >
        <LoadingButtonLabel loading={saving}>Save</LoadingButtonLabel>
      </button>
    </div>
  );
}
