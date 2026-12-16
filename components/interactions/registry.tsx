"use client";

import type { ComponentType } from "react";
import { CursorEdgeGlowButton } from "./cursor-edge-glow-button/component";
import { CursorFollowShareButton } from "./cursor-follow-share-button/component";
import { ExpandingContactButton } from "./expanding-contact-button/component";
import { ContactRevealButton } from "./contact-reveal-button/component";
import { ContactDetailsReveal } from "./contact-details-reveal/component";
import { SocialIconButtons } from "./social-icon-buttons/component";
import { SocialHighlightCards } from "./social-highlight-cards/component";
import { SubscribeShineButton } from "./subscribe-shine-button/component";
import { ExpandingNewsletterButton } from "./expanding-newsletter-button/component";
import { NextRevealButton } from "./next-reveal-button/component";
import { PricingSlideLink } from "./pricing-slide-link/component";
import { SpotlightIndicator } from "./spotlight-indicator/component";
import { ReadMoreSwap } from "./read-more-swap/component";
import { ProjectsArrowButton } from "./projects-arrow-button/component";
import { WhatsNewGlowButton } from "./whats-new-glow-button/component";
import { PreviewInBrowserButton } from "./preview-browser-button/component";
import { IconSwapButton } from "./icon-swap-button/component";
import { MagneticFillButton } from "./magnetic-fill-button/component";
import { SlidingSendButton } from "./sliding-send-button/component";
import { GetStartedCircleSwap } from "./get-started-circle-swap/component";
import { ProjectTextSwapButton } from "./project-text-swap-button/component";
import { ViewMoreTextSwap } from "./view-more-text-swap/component";
import { GradientUnderlineButton } from "./gradient-underline-button/component";
import { YellowFillPreviewButton } from "./yellow-fill-preview-button/component";
import { WhiteContactOrbitButton } from "./white-contact-orbit-button/component";
import { CircleSurfaceButton } from "./circle-surface-button/component";
import { InsetCircleButton } from "./inset-circle-button/component";
import { SlidingArrowLabel } from "./sliding-arrow-label/component";
import { OrangeCircleFillButton } from "./orange-circle-fill-button/component";
import { LayeredGradientButton } from "./layered-gradient-button/component";
import { StaggeredLetterGlowButton } from "./staggered-letter-glow-button/component";
import { StaggeredLetterTextSwap } from "./staggered-letter-text-swap/component";
import { GlowArrowButton } from "./glow-arrow-button/component";
import { TalkArrowRevealButton } from "./talk-arrow-reveal-button/component";
import { SeeMoreSwapButton } from "./see-more-swap-button/component";
import { NeonInvertButton } from "./neon-invert-button/component";
import { ContactUnderlineButton } from "./contact-underline-button/component";
import { SlidingContentTabs } from "./sliding-content-tabs/component";
import { SlidingUnderlineTabs } from "./sliding-underline-tabs/component";
import { FloatingNewsletterButton } from "./floating-newsletter-button/component";
import { AuroraDownloadButton } from "./aurora-download-button/component";
import { OutlineWipeButton } from "./outline-wipe-button/component";
import { BlurGlideMenu } from "./blur-glide-menu/component";
import { ExpandingIconTabs } from "./expanding-icon-tabs/component";
import { NextDotFillButton } from "./next-dot-fill-button/component";
import { SecurePurchaseButton } from "./secure-purchase-button/component";
import { HoverGlideCards } from "./hover-glide-cards/component";
import { PreviewHoverToolbar } from "./preview-hover-toolbar/component";
import { ScrubNumberField } from "./scrub-number-field/component";
import { HoldToDeleteButton } from "./hold-to-delete-button/component";
import { BounceCheckboxList } from "./bounce-checkbox/component";
import { FuseUndoButton } from "./fuse-undo-button/component";
import { ProgressRingCheckList } from "./progress-ring-check/component";
import { CountUpStat } from "./count-up-number/component";
import { GlidePillTabs } from "./glide-pill-tabs/component";
import { RollingNumberStepper } from "./rolling-number-stepper/component";
import { ThemeSwitchTrio } from "./theme-switch-trio/component";
import { CompleteSpinnerButton } from "./complete-spinner-button/component";

import { CopyConfirmButton } from "./copy-confirm-button/component";
import { ShakeErrorField } from "./shake-error-field/component";
import { PasswordStrengthField } from "./password-strength-field/component";
import { VerificationCodeField } from "./verification-code-field/component";
import { StackingToasts } from "./stacking-toasts/component";
import { AutosaveStatus } from "./autosave-status/component";
import { SkeletonReveal } from "./skeleton-reveal/component";
import { UploadDropzone } from "./upload-dropzone/component";
import { NotificationBadgeBell } from "./notification-badge-bell/component";
import { SquishToggleSwitch } from "./squish-toggle-switch/component";
import { DragReorderList } from "./drag-reorder-list/component";
const interactionComponents: Record<string, ComponentType> = {
  "copy-confirm-button": CopyConfirmButton,
  "shake-error-field": ShakeErrorField,
  "password-strength-field": PasswordStrengthField,
  "verification-code-field": VerificationCodeField,
  "stacking-toasts": StackingToasts,
  "autosave-status": AutosaveStatus,
  "skeleton-reveal": SkeletonReveal,
  "upload-dropzone": UploadDropzone,
  "notification-badge-bell": NotificationBadgeBell,
  "squish-toggle-switch": SquishToggleSwitch,
  "drag-reorder-list": DragReorderList,
  "theme-switch-trio": ThemeSwitchTrio,
  "complete-spinner-button": CompleteSpinnerButton,
  "cursor-edge-glow-button": CursorEdgeGlowButton,
  "cursor-follow-share-button": CursorFollowShareButton,
  "scrub-number-field": ScrubNumberField,
  "hold-to-delete-button": HoldToDeleteButton,
  "bounce-checkbox": BounceCheckboxList,
  "fuse-undo-button": FuseUndoButton,
  "progress-ring-check": ProgressRingCheckList,
  "count-up-number": CountUpStat,
  "glide-pill-tabs": GlidePillTabs,
  "rolling-number-stepper": RollingNumberStepper,
  "expanding-contact-button": ExpandingContactButton,
  "contact-reveal-button": ContactRevealButton,
  "contact-details-reveal": ContactDetailsReveal,
  "social-icon-buttons": SocialIconButtons,
  "social-highlight-cards": SocialHighlightCards,
  "subscribe-shine-button": SubscribeShineButton,
  "expanding-newsletter-button": ExpandingNewsletterButton,
  "next-reveal-button": NextRevealButton,
  "pricing-slide-link": PricingSlideLink,
  "spotlight-indicator": SpotlightIndicator,
  "read-more-swap": ReadMoreSwap,
  "projects-arrow-button": ProjectsArrowButton,
  "whats-new-glow-button": WhatsNewGlowButton,
  "preview-browser-button": PreviewInBrowserButton,
  "icon-swap-button": IconSwapButton,
  "magnetic-fill-button": MagneticFillButton,
  "sliding-send-button": SlidingSendButton,
  "get-started-circle-swap": GetStartedCircleSwap,
  "outline-wipe-button": OutlineWipeButton,
  "project-text-swap-button": ProjectTextSwapButton,
  "view-more-text-swap": ViewMoreTextSwap,
  "gradient-underline-button": GradientUnderlineButton,
  "yellow-fill-preview-button": YellowFillPreviewButton,
  "white-contact-orbit-button": WhiteContactOrbitButton,
  "circle-surface-button": CircleSurfaceButton,
  "inset-circle-button": InsetCircleButton,
  "sliding-arrow-label": SlidingArrowLabel,
  "orange-circle-fill-button": OrangeCircleFillButton,
  "layered-gradient-button": LayeredGradientButton,
  "staggered-letter-glow-button": StaggeredLetterGlowButton,
  "staggered-letter-text-swap": StaggeredLetterTextSwap,
  "glow-arrow-button": GlowArrowButton,
  "talk-arrow-reveal-button": TalkArrowRevealButton,
  "see-more-swap-button": SeeMoreSwapButton,
  "neon-invert-button": NeonInvertButton,
  "contact-underline-button": ContactUnderlineButton,
  "blur-glide-menu": BlurGlideMenu,
  "expanding-icon-tabs": ExpandingIconTabs,
  "next-dot-fill-button": NextDotFillButton,
  "secure-purchase-button": SecurePurchaseButton,
  "hover-glide-cards": HoverGlideCards,
  "preview-hover-toolbar": PreviewHoverToolbar,
  "sliding-content-tabs": SlidingContentTabs,
  "sliding-underline-tabs": SlidingUnderlineTabs,
  "floating-newsletter-button": FloatingNewsletterButton,
  "aurora-download-button": AuroraDownloadButton,
};

export function InteractionPreview({ id }: { id: string }) {
  const Component = interactionComponents[id];
  return Component ? <Component /> : null;
}
