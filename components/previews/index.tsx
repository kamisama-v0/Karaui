import dynamic from "next/dynamic";
import type { ComponentType } from "react";

// Every preview is a client component dragging the library + motion with it.
// Lazy chunks keep a page's JS limited to the previews it actually renders.
export const previews: Record<string, ComponentType> = {
  "motion/install-a-block": dynamic(() =>
    import("./motion/install-a-block.preview").then((m) => m.InstallABlockPreview),
  ),
  "motion/shared-card": dynamic(() =>
    import("./motion/shared-card.preview").then((m) => m.SharedCardPreview),
  ),
  "motion/card-fan": dynamic(() =>
    import("./motion/card-fan.preview").then((m) => m.CardFanPreview),
  ),
  "motion/radial-reveal": dynamic(() =>
    import("./motion/radial-reveal.preview").then((m) => m.RadialRevealPreview),
  ),
  "motion/success-stamp": dynamic(() =>
    import("./motion/success-stamp.preview").then((m) => m.SuccessStampPreview),
  ),
  "blocks/isometric-campus": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricCampusPreview),
  ),
  "blocks/isometric-district": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricDistrictPreview),
  ),
  "blocks/isometric-house": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricHousePreview),
  ),
  "blocks/isometric-hotel": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricHotelPreview),
  ),
  "blocks/isometric-factory": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricFactoryPreview),
  ),
  "blocks/isometric-tower": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricTowerPreview),
  ),
  "blocks/isometric-helipad": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricHelipadPreview),
  ),
  "blocks/isometric-building": dynamic(() =>
    import("./blocks/isometric-district.preview").then((m) => m.IsometricOfficePreview),
  ),

  "agents/chat-app": dynamic(() =>
    import("./agents/chat-app.preview").then(
      (m) => m.ChatAppPreview,
    ),
  ),
  "agents/ai-sidebar": dynamic(() =>
    import("./agents/ai-sidebar.preview").then((m) => m.AISidebarPreview),
  ),
  "agents/message-bubble": dynamic(() =>
    import("./agents/message-bubble.preview").then(
      (m) => m.MessageBubblePreview,
    ),
  ),
  "agents/message-bubble-avatars": dynamic(() =>
    import("./agents/message-bubble-avatars.preview").then(
      (m) => m.MessageBubbleAvatarsPreview,
    ),
  ),
  "agents/message-bubble-collapsible": dynamic(() =>
    import("./agents/message-bubble-collapsible.preview").then(
      (m) => m.MessageBubbleCollapsiblePreview,
    ),
  ),
  "agents/message": dynamic(() =>
    import("./agents/message.preview").then((m) => m.MessagePreview),
  ),
  "agents/message-scroller": dynamic(() =>
    import("./agents/message-scroller.preview").then(
      (m) => m.MessageScrollerPreview,
    ),
  ),
  "agents/prompt-input": dynamic(() =>
    import("./agents/prompt-input.preview").then((m) => m.PromptInputPreview),
  ),
  "agents/todo-list": dynamic(() =>
    import("./agents/todo-list.preview").then((m) => m.TodoListPreview),
  ),
  "agents/code-block": dynamic(() =>
    import("./agents/code-block.preview").then((m) => m.CodeBlockPreview),
  ),
  "agents/approval-card-question": dynamic(() =>
    import("./agents/approval-card-question.preview").then(
      (m) => m.ApprovalCardQuestionPreview,
    ),
  ),
  "agents/approval-card-review": dynamic(() =>
    import("./agents/approval-card-review.preview").then(
      (m) => m.ApprovalCardReviewPreview,
    ),
  ),
  "agents/tool-result-terminal": dynamic(() =>
    import("./agents/tool-result-terminal.preview").then(
      (m) => m.ToolResultTerminalPreview,
    ),
  ),
  "agents/file-diff": dynamic(() =>
    import("./agents/file-diff.preview").then((m) => m.FileDiffPreview),
  ),
  "agents/tool-result-request": dynamic(() =>
    import("./agents/tool-result-request.preview").then(
      (m) => m.ToolResultRequestPreview,
    ),
  ),
  "agents/streaming-response": dynamic(() =>
    import("./agents/streaming-response.preview").then(
      (m) => m.StreamingResponsePreview,
    ),
  ),
  "agents/image-generation": dynamic(() =>
    import("./agents/image-generation.preview").then(
      (m) => m.ImageGenerationPreview,
    ),
  ),
  "agents/tool-approval": dynamic(() =>
    import("./agents/tool-approval.preview").then(
      (m) => m.ToolApprovalPreview,
    ),
  ),
  "agents/citations": dynamic(() =>
    import("./agents/citations.preview").then((m) => m.CitationsPreview),
  ),
  "agents/agent-activity-text": dynamic(() =>
    import("./agents/agent-activity-text.preview").then(
      (m) => m.AgentActivityTextPreview,
    ),
  ),
  "agents/agent-activity-steps": dynamic(() =>
    import("./agents/agent-activity-steps.preview").then(
      (m) => m.AgentActivityStepsPreview,
    ),
  ),
  "agents/agent-activity-search": dynamic(() =>
    import("./agents/agent-activity-search.preview").then(
      (m) => m.AgentActivitySearchPreview,
    ),
  ),
  "agents/agent-activity-tools": dynamic(() =>
    import("./agents/agent-activity-tools.preview").then(
      (m) => m.AgentActivityToolsPreview,
    ),
  ),
  "agents/agent-activity-mixed": dynamic(() =>
    import("./agents/agent-activity.preview").then(
      (m) => m.AgentActivityMixedPreview,
    ),
  ),
  "agents/agent-trace": dynamic(() =>
    import("./agents/agent-trace.preview").then((m) => m.AgentTracePreview),
  ),
  "agents/thinking-shimmer": dynamic(() =>
    import("./agents/thinking-shimmer.preview").then(
      (m) => m.ThinkingShimmerPreview,
    ),
  ),
  "agents/agent-progress": dynamic(() =>
    import("./agents/agent-progress.preview").then(
      (m) => m.AgentProgressPreview,
    ),
  ),
  "agents/reasoning-text": dynamic(() =>
    import("./agents/reasoning-text.preview").then(
      (m) => m.ReasoningTextPreview,
    ),
  ),
  "blocks/infinite-masonry": dynamic(() =>
    import("./blocks/infinite-masonry.preview").then(
      (m) => m.InfiniteMasonryPreview,
    ),
  ),
  "blocks/notification-stack": dynamic(() =>
    import("./blocks/notification-stack.preview").then(
      (m) => m.NotificationStackPreview,
    ),
  ),
  "blocks/project-folder": dynamic(() =>
    import("./blocks/project-folder.preview").then(
      (m) => m.ProjectFolderPreview,
    ),
  ),
  "blocks/knockout-bracket": dynamic(() =>
    import("./blocks/knockout-bracket.preview").then(
      (m) => m.KnockoutBracketPreview,
    ),
  ),
  "blocks/knockout-wheel": dynamic(() =>
    import("./blocks/knockout-wheel.preview").then((m) => m.KnockoutWheelPreview),
  ),
  "blocks/dynamic-island": dynamic(() =>
    import("./blocks/dynamic-island.preview").then((m) => m.DynamicIslandPreview),
  ),
  "blocks/swap": dynamic(() =>
    import("./blocks/swap.preview").then((m) => m.SwapPreview),
  ),
  "blocks/command-palette": dynamic(() =>
    import("./blocks/command-palette.preview").then((m) => m.CommandPalettePreview),
  ),
  "blocks/morphing-search": dynamic(() =>
    import("./blocks/morphing-search.preview").then(
      (m) => m.MorphingSearchPreview,
    ),
  ),
  "blocks/feedback-widget": dynamic(() =>
    import("./blocks/feedback-widget.preview").then((m) => m.FeedbackWidgetPreview),
  ),
  "blocks/bloom-menu": dynamic(() =>
    import("./blocks/bloom-menu.preview").then((m) => m.BloomMenuPreview),
  ),
  "blocks/expandable-action-bar": dynamic(() =>
    import("./blocks/expandable-action-bar.preview").then((m) => m.ExpandableActionBarPreview),
  ),
  "blocks/overflow-actions": dynamic(() =>
    import("./blocks/overflow-actions.preview").then((m) => m.OverflowActionsPreview),
  ),
  "blocks/expandable-tabs": dynamic(() =>
    import("./blocks/expandable-tabs.preview").then((m) => m.ExpandableTabsPreview),
  ),
  "blocks/morphing-tabs": dynamic(() =>
    import("./blocks/morphing-tabs.preview").then((m) => m.MorphingTabsPreview),
  ),
  "blocks/swipeable-list": dynamic(() =>
    import("./blocks/swipeable-list.preview").then((m) => m.SwipeableListPreview),
  ),
  "blocks/file-upload": dynamic(() =>
    import("./blocks/file-upload.preview").then((m) => m.FileUploadPreview),
  ),
  "blocks/attachment-upload": dynamic(() =>
    import("./blocks/attachment-upload.preview").then(
      (m) => m.AttachmentUploadPreview,
    ),
  ),
  "blocks/prediction-market": dynamic(() =>
    import("./blocks/prediction-market.preview").then(
      (m) => m.PredictionMarketPreview,
    ),
  ),
  "blocks/wallet-card": dynamic(() =>
    import("./blocks/wallet-card.preview").then((m) => m.WalletCardPreview),
  ),
  "blocks/availability-scheduler": dynamic(() =>
    import("./blocks/availability-scheduler.preview").then(
      (m) => m.AvailabilitySchedulerPreview,
    ),
  ),
  "motion/table": dynamic(() =>
    import("./motion/table.preview").then((m) => m.TablePreview),
  ),
  "motion/table-editable": dynamic(() =>
    import("./motion/table-editable.preview").then(
      (m) => m.TableEditablePreview,
    ),
  ),
  "motion/table-async": dynamic(() =>
    import("./motion/table-async.preview").then((m) => m.TableAsyncPreview),
  ),
  "motion/bouncy-accordion": dynamic(() =>
    import("./motion/bouncy-accordion.preview").then(
      (m) => m.BouncyAccordionPreview,
    ),
  ),
  "motion/tilt-card": dynamic(() =>
    import("./motion/tilt-card.preview").then((m) => m.TiltCardPreview),
  ),
  "motion/marquee": dynamic(() =>
    import("./motion/marquee.preview").then((m) => m.MarqueePreview),
  ),
  "motion/text-animation": dynamic(() =>
    import("./motion/text-animation.preview").then((m) => m.TextAnimationPreview),
  ),
  "motion/text-scramble": dynamic(() =>
    import("./motion/text-scramble.preview").then(
      (m) => m.TextScramblePreview,
    ),
  ),
  "motion/text-shimmer": dynamic(() =>
    import("./motion/text-shimmer.preview").then((m) => m.TextShimmerPreview),
  ),
  "motion/chromatic-text-reveal": dynamic(() =>
    import("./motion/chromatic-text-reveal.preview").then(
      (m) => m.ChromaticTextRevealPreview,
    ),
  ),
  "motion/number": dynamic(() =>
    import("./motion/number.preview").then((m) => m.NumberPreview),
  ),
  "motion/animated-number": dynamic(() =>
    import("./motion/animated-number.preview").then((m) => m.AnimatedNumberPreview),
  ),
  "motion/number-ticker": dynamic(() =>
    import("./motion/number-ticker.preview").then((m) => m.NumberTickerPreview),
  ),
  "motion/animated-badge": dynamic(() =>
    import("./motion/animated-badge.preview").then((m) => m.AnimatedBadgePreview),
  ),
  "motion/animated-toast-stack": dynamic(() =>
    import("./motion/animated-toast-stack.preview").then((m) => m.AnimatedToastStackPreview),
  ),
  "motion/action-swap": dynamic(() =>
    import("./motion/action-swap.preview").then((m) => m.ActionSwapPreview),
  ),
  "motion/action-swap-blur": dynamic(() =>
    import("./motion/action-swap-blur.preview").then((m) => m.ActionSwapBlurPreview),
  ),
  "motion/action-swap-roll": dynamic(() =>
    import("./motion/action-swap-roll.preview").then((m) => m.ActionSwapRollPreview),
  ),
  "motion/action-swap-cascade": dynamic(() =>
    import("./motion/action-swap-cascade.preview").then((m) => m.ActionSwapCascadePreview),
  ),
  "motion/bottom-sheet": dynamic(() =>
    import("./motion/bottom-sheet.preview").then((m) => m.BottomSheetPreview),
  ),
  "motion/pull-to-refresh": dynamic(() =>
    import("./motion/pull-to-refresh.preview").then(
      (m) => m.PullToRefreshPreview,
    ),
  ),
  "motion/tabs": dynamic(() =>
    import("./motion/tabs.preview").then((m) => m.TabsPreview),
  ),
  "motion/switch": dynamic(() =>
    import("./motion/switch.preview").then((m) => m.SwitchPreview),
  ),
  "motion/input": dynamic(() =>
    import("./motion/input.preview").then((m) => m.InputPreview),
  ),
  "motion/select": dynamic(() =>
    import("./motion/select.preview").then((m) => m.SelectPreview),
  ),
  "motion/select-morph": dynamic(() =>
    import("./motion/select-morph.preview").then((m) => m.SelectMorphPreview),
  ),
  "motion/combobox": dynamic(() =>
    import("./motion/combobox.preview").then((m) => m.ComboboxPreview),
  ),
  "motion/checkbox": dynamic(() =>
    import("./motion/checkbox.preview").then((m) => m.CheckboxPreview),
  ),
  "motion/radio": dynamic(() =>
    import("./motion/radio.preview").then((m) => m.RadioPreview),
  ),
  "blocks/otp-input": dynamic(() =>
    import("./blocks/otp-input.preview").then((m) => m.OTPInputPreview),
  ),
  "blocks/signup-form": dynamic(() =>
    import("./blocks/signup-form.preview").then((m) => m.SignUpFormPreview),
  ),
  "blocks/not-found-glitch": dynamic(() =>
    import("./blocks/not-found-glitch.preview").then((m) => m.NotFoundGlitchPreview),
  ),
  "blocks/not-found-magnetic": dynamic(() =>
    import("./blocks/not-found-magnetic.preview").then((m) => m.NotFoundMagneticPreview),
  ),
  "blocks/not-found-spotlight": dynamic(() =>
    import("./blocks/not-found-spotlight.preview").then((m) => m.NotFoundSpotlightPreview),
  ),
  "blocks/not-found-stacked": dynamic(() =>
    import("./blocks/not-found-stacked.preview").then((m) => m.NotFoundStackedPreview),
  ),
  "blocks/not-found-terminal": dynamic(() =>
    import("./blocks/not-found-terminal.preview").then((m) => m.NotFoundTerminalPreview),
  ),
  "motion/drawer": dynamic(() =>
    import("./motion/drawer.preview").then((m) => m.DrawerPreview),
  ),
  "motion/shared-layout-bg": dynamic(() =>
    import("./motion/shared-layout-bg.preview").then((m) => m.SharedLayoutBgPreview),
  ),
  "motion/bounce-sidebar": dynamic(() =>
    import("./motion/bounce-sidebar.preview").then(
      (m) => m.BounceSidebarPreview,
    ),
  ),
  "motion/animated-sidebar": dynamic(() =>
    import("./motion/animated-sidebar.preview").then(
      (m) => m.AnimatedSidebarPreview,
    ),
  ),
  "motion/preview-rail": dynamic(() =>
    import("./motion/preview-rail.preview").then(
      (m) => m.PreviewRailPreview,
    ),
  ),
  "motion/dock": dynamic(() =>
    import("./motion/dock.preview").then((m) => m.DockPreview),
  ),
  "motion/tooltip": dynamic(() =>
    import("./motion/tooltip.preview").then((m) => m.TooltipPreview),
  ),
  "motion/context-menu": dynamic(() =>
    import("./motion/context-menu.preview").then((m) => m.ContextMenuPreview),
  ),
  "motion/popover": dynamic(() =>
    import("./motion/popover.preview").then((m) => m.PopoverPreview),
  ),
  "motion/popover-morph": dynamic(() =>
    import("./motion/popover-morph.preview").then((m) => m.MorphPopoverPreview),
  ),
  "motion/morphing-modal": dynamic(() =>
    import("./motion/morphing-modal.preview").then((m) => m.MorphingModalPreview),
  ),
  "motion/center-morph-modal": dynamic(() =>
    import("./motion/center-morph-modal.preview").then(
      (m) => m.CenterMorphModalPreview,
    ),
  ),
  "motion/text-reveal": dynamic(() =>
    import("./motion/text-reveal.preview").then((m) => m.TextRevealPreview),
  ),
  "motion/text-cascade": dynamic(() =>
    import("./motion/text-cascade.preview").then((m) => m.TextCascadePreview),
  ),
  "motion/button": dynamic(() =>
    import("./motion/button-base.preview").then((m) => m.ButtonBasePreview),
  ),
  "motion/button-base": dynamic(() =>
    import("./motion/button-base.preview").then((m) => m.ButtonBasePreview),
  ),
  "motion/button-stateful": dynamic(() =>
    import("./motion/button-stateful.preview").then((m) => m.ButtonStatefulPreview),
  ),
  "motion/button-magnetic": dynamic(() =>
    import("./motion/button-magnetic.preview").then((m) => m.ButtonMagneticPreview),
  ),
  "motion/scratch-card": dynamic(() =>
    import("./motion/scratch-card.preview").then((m) => m.ScratchCardPreview),
  ),
  "motion/peel-note": dynamic(() =>
    import("./motion/peel-note.preview").then((m) => m.PeelNotePreview),
  ),
  "motion/trace-button": dynamic(() =>
    import("./motion/trace-button.preview").then((m) => m.TraceButtonPreview),
  ),
  "motion/expanding-arrow-button": dynamic(() =>
    import("./motion/expanding-arrow-button.preview").then(
      (m) => m.ExpandingArrowButtonPreview,
    ),
  ),
  "motion/hold-action-button": dynamic(() =>
    import("./motion/hold-action-button.preview").then(
      (m) => m.HoldActionButtonPreview,
    ),
  ),
  "motion/slide-action-button": dynamic(() =>
    import("./motion/slide-action-button.preview").then(
      (m) => m.SlideActionButtonPreview,
    ),
  ),
  "motion/theme-toggle": dynamic(() =>
    import("./motion/theme-toggle.preview").then((m) => m.ThemeTogglePreview),
  ),
  "motion/smooth-scroll": dynamic(() =>
    import("./motion/smooth-scroll.preview").then((m) => m.SmoothScrollPreview),
  ),
  "motion/scroll-progress": dynamic(() =>
    import("./motion/scroll-progress.preview").then((m) => m.ScrollProgressPreview),
  ),
  "motion/parallax": dynamic(() =>
    import("./motion/parallax.preview").then((m) => m.ParallaxPreview),
  ),
  "motion/scroll-to": dynamic(() =>
    import("./motion/scroll-to.preview").then((m) => m.ScrollToPreview),
  ),
  "motion/scroll-reveal": dynamic(() =>
    import("./motion/scroll-reveal.preview").then((m) => m.ScrollRevealPreview),
  ),
  "motion/range-slider": dynamic(() =>
    import("./motion/range-slider.preview").then((m) => m.RangeSliderPreview),
  ),
  "motion/range-slider-fluid": dynamic(() =>
    import("./motion/range-slider-fluid.preview").then(
      (m) => m.RangeSliderFluidPreview,
    ),
  ),
  "motion/range-slider-wave": dynamic(() =>
    import("./motion/range-slider-wave.preview").then(
      (m) => m.RangeSliderWavePreview,
    ),
  ),
  "motion/range-slider-bubble": dynamic(() =>
    import("./motion/range-slider-bubble.preview").then(
      (m) => m.RangeSliderBubblePreview,
    ),
  ),
  "motion/range-slider-ruler": dynamic(() =>
    import("./motion/range-slider-ruler.preview").then(
      (m) => m.RangeSliderRulerPreview,
    ),
  ),
  "motion/wheel-picker": dynamic(() =>
    import("./motion/wheel-picker.preview").then((m) => m.WheelPickerPreview),
  ),
  "motion/calendar": dynamic(() =>
    import("./motion/calendar.preview").then((m) => m.CalendarPreview),
  ),
  "motion/calendar-range": dynamic(() =>
    import("./motion/calendar-range.preview").then(
      (m) => m.CalendarRangePreview,
    ),
  ),
  "motion/chart-area": dynamic(() =>
    import("./motion/chart-area.preview").then((m) => m.ChartAreaPreview),
  ),
  "motion/chart-bar-horizontal": dynamic(() =>
    import("./motion/chart-bar-horizontal.preview").then(
      (m) => m.ChartBarHorizontalPreview,
    ),
  ),
  "motion/chart-radial": dynamic(() =>
    import("./motion/chart-radial.preview").then((m) => m.ChartRadialPreview),
  ),
  "motion/chart-bar": dynamic(() =>
    import("./motion/chart-bar.preview").then((m) => m.ChartBarPreview),
  ),
  "motion/chart-line": dynamic(() =>
    import("./motion/chart-line.preview").then((m) => m.ChartLinePreview),
  ),
  "motion/chart-donut": dynamic(() =>
    import("./motion/chart-donut.preview").then((m) => m.ChartDonutPreview),
  ),
  "motion/sparkline": dynamic(() =>
    import("./motion/sparkline.preview").then((m) => m.SparklinePreview),
  ),
  "motion/stepper": dynamic(() =>
    import("./motion/stepper.preview").then((m) => m.StepperPreview),
  ),
  "motion/date-picker": dynamic(() =>
    import("./motion/date-picker.preview").then((m) => m.DatePickerPreview),
  ),
  "motion/shader-background": dynamic(() =>
    import("./motion/shader-background.preview").then(
      (m) => m.ShaderBackgroundPreview,
    ),
  ),
  "motion/cylinder-carousel": dynamic(() =>
    import("./motion/cylinder-carousel.preview").then(
      (m) => m.CylinderCarouselPreview,
    ),
  ),
  "motion/loader": dynamic(() =>
    import("./motion/loader.preview").then((m) => m.LoaderPreview),
  ),
  "motion/sortable-list": dynamic(() =>
    import("./motion/sortable-list.preview").then((m) => m.SortableListPreview),
  ),
  "motion/tree-view": dynamic(() =>
    import("./motion/tree-view.preview").then((m) => m.TreeViewPreview),
  ),
  "motion/resizable-panels": dynamic(() =>
    import("./motion/resizable-panels.preview").then((m) => m.ResizablePanelsPreview),
  ),
  "motion/image-compare": dynamic(() =>
    import("./motion/image-compare.preview").then((m) => m.ImageComparePreview),
  ),
  "motion/timeline": dynamic(() =>
    import("./motion/timeline.preview").then((m) => m.TimelinePreview),
  ),
  "motion/tag-input": dynamic(() =>
    import("./motion/tag-input.preview").then((m) => m.TagInputPreview),
  ),
  "motion/color-picker": dynamic(() =>
    import("./motion/color-picker.preview").then((m) => m.ColorPickerPreview),
  ),
  "motion/rating": dynamic(() =>
    import("./motion/rating.preview").then((m) => m.RatingPreview),
  ),
  "motion/number-stepper": dynamic(() =>
    import("./motion/number-stepper.preview").then((m) => m.NumberStepperPreview),
  ),
  "motion/pagination": dynamic(() =>
    import("./motion/pagination.preview").then((m) => m.PaginationPreview),
  ),
  "motion/copy-button": dynamic(() =>
    import("./motion/copy-button.preview").then((m) => m.CopyButtonPreview),
  ),
  "agents/voice-input": dynamic(() =>
    import("./agents/voice-input.preview").then((m) => m.VoiceInputPreview),
  ),
  "blocks/kanban-board": dynamic(() =>
    import("./blocks/kanban-board.preview").then((m) => m.KanbanBoardPreview),
  ),
  "motion/chart-heatmap": dynamic(() =>
    import("./motion/chart-heatmap.preview").then((m) => m.ChartHeatmapPreview),
  ),
  "motion/chart-gauge": dynamic(() =>
    import("./motion/chart-gauge.preview").then((m) => m.ChartGaugePreview),
  ),
  "motion/chart-funnel": dynamic(() =>
    import("./motion/chart-funnel.preview").then((m) => m.ChartFunnelPreview),
  ),
  "motion/date-range-picker": dynamic(() =>
    import("./motion/date-range-picker.preview").then(
      (m) => m.DateRangePickerPreview,
    ),
  ),
  "motion/calendar-multiple": dynamic(() =>
    import("./motion/calendar-multiple.preview").then(
      (m) => m.CalendarMultiplePreview,
    ),
  ),
  "motion/calendar-week": dynamic(() =>
    import("./motion/calendar-week.preview").then((m) => m.CalendarWeekPreview),
  ),
  "motion/booking-calendar": dynamic(() =>
    import("./motion/booking-calendar.preview").then((m) => m.BookingCalendarPreview),
  ),
  "motion/time-picker": dynamic(() =>
    import("./motion/time-picker.preview").then((m) => m.TimePickerPreview),
  ),
  "motion/date-time-picker": dynamic(() =>
    import("./motion/date-time-picker.preview").then((m) => m.DateTimePickerPreview),
  ),
  "motion/month-picker": dynamic(() =>
    import("./motion/month-picker.preview").then((m) => m.MonthPickerPreview),
  ),
  "motion/table-advanced": dynamic(() =>
    import("./motion/table-advanced.preview").then((m) => m.TableAdvancedPreview),
  ),
  "motion/toast-promise": dynamic(() =>
    import("./motion/toast-promise.preview").then((m) => m.ToastPromisePreview),
  ),
  "motion/carousel": dynamic(() =>
    import("./motion/carousel.preview").then((m) => m.CarouselPreview),
  ),
  "motion/markdown-editor": dynamic(() =>
    import("./motion/markdown-editor.preview").then((m) => m.MarkdownEditorPreview),
  ),
  "motion/tour": dynamic(() =>
    import("./motion/tour.preview").then((m) => m.TourPreview),
  ),
  "motion/avatar-group": dynamic(() =>
    import("./motion/avatar-group.preview").then((m) => m.AvatarGroupPreview),
  ),
  "blocks/event-calendar": dynamic(() =>
    import("./blocks/event-calendar.preview").then((m) => m.EventCalendarPreview),
  ),
  "blocks/pricing-table": dynamic(() =>
    import("./blocks/pricing-table.preview").then((m) => m.PricingTablePreview),
  ),
  "motion/dropdown-menu": dynamic(() =>
    import("./motion/dropdown-menu.preview").then((m) => m.DropdownMenuPreview),
  ),
  "motion/hover-card": dynamic(() =>
    import("./motion/hover-card.preview").then((m) => m.HoverCardPreview),
  ),
  "motion/kbd": dynamic(() =>
    import("./motion/kbd.preview").then((m) => m.KbdPreview),
  ),
  "motion/dialog": dynamic(() =>
    import("./motion/dialog.preview").then((m) => m.DialogPreview),
  ),
  "motion/alert": dynamic(() =>
    import("./motion/alert.preview").then((m) => m.AlertPreview),
  ),
  "blocks/cookie-consent": dynamic(() =>
    import("./blocks/cookie-consent.preview").then((m) => m.CookieConsentPreview),
  ),
  "motion/progress": dynamic(() =>
    import("./motion/progress.preview").then((m) => m.ProgressPreview),
  ),
  "motion/skeleton": dynamic(() =>
    import("./motion/skeleton.preview").then((m) => m.SkeletonPreview),
  ),
  "motion/empty-state": dynamic(() =>
    import("./motion/empty-state.preview").then((m) => m.EmptyStatePreview),
  ),
  "motion/breadcrumb": dynamic(() =>
    import("./motion/breadcrumb.preview").then((m) => m.BreadcrumbPreview),
  ),
  "motion/segmented-control": dynamic(() =>
    import("./motion/segmented-control.preview").then((m) => m.SegmentedControlPreview),
  ),
  "blocks/navigation-menu": dynamic(() =>
    import("./blocks/navigation-menu.preview").then((m) => m.NavigationMenuPreview),
  ),
  "motion/multi-select": dynamic(() =>
    import("./motion/multi-select.preview").then((m) => m.MultiSelectPreview),
  ),
  "motion/phone-input": dynamic(() =>
    import("./motion/phone-input.preview").then((m) => m.PhoneInputPreview),
  ),
  "motion/password-input": dynamic(() =>
    import("./motion/password-input.preview").then((m) => m.PasswordInputPreview),
  ),
  "blocks/bento-grid": dynamic(() =>
    import("./blocks/bento-grid.preview").then((m) => m.BentoGridPreview),
  ),
  "blocks/stat-card": dynamic(() =>
    import("./blocks/stat-card.preview").then((m) => m.StatCardPreview),
  ),
  "blocks/notification-center": dynamic(() =>
    import("./blocks/notification-center.preview").then((m) => m.NotificationCenterPreview),
  ),
  "blocks/faq-section": dynamic(() =>
    import("./blocks/faq-section.preview").then((m) => m.FaqSectionPreview),
  ),
  "blocks/testimonial-wall": dynamic(() =>
    import("./blocks/testimonial-wall.preview").then((m) => m.TestimonialWallPreview),
  ),
  "blocks/hero-section": dynamic(() =>
    import("./blocks/hero-section.preview").then((m) => m.HeroSectionPreview),
  ),
  "blocks/footer-section": dynamic(() =>
    import("./blocks/footer-section.preview").then((m) => m.FooterSectionPreview),
  ),
  "blocks/cta-section": dynamic(() =>
    import("./blocks/cta-section.preview").then((m) => m.CtaSectionPreview),
  ),
  "blocks/logo-cloud": dynamic(() =>
    import("./blocks/logo-cloud.preview").then((m) => m.LogoCloudPreview),
  ),
  "blocks/how-it-works": dynamic(() =>
    import("./blocks/how-it-works.preview").then((m) => m.HowItWorksPreview),
  ),
  "blocks/integrations-section": dynamic(() =>
    import("./blocks/integrations-section.preview").then((m) => m.IntegrationsSectionPreview),
  ),
  "blocks/image-gallery": dynamic(() =>
    import("./blocks/image-gallery.preview").then((m) => m.ImageGalleryPreview),
  ),
  "blocks/newsletter-section": dynamic(() =>
    import("./blocks/newsletter-section.preview").then((m) => m.NewsletterSectionPreview),
  ),
  "blocks/team-section": dynamic(() =>
    import("./blocks/team-section.preview").then((m) => m.TeamSectionPreview),
  ),
  "blocks/content-section": dynamic(() =>
    import("./blocks/content-section.preview").then((m) => m.ContentSectionPreview),
  ),
  "blocks/audit-trail": dynamic(() =>
    import("./blocks/audit-trail.preview").then((m) => m.AuditTrailPreview),
  ),
  "blocks/approval-queue": dynamic(() =>
    import("./blocks/approval-queue.preview").then((m) => m.ApprovalQueuePreview),
  ),
  "blocks/log-explorer": dynamic(() =>
    import("./blocks/log-explorer.preview").then((m) => m.LogExplorerPreview),
  ),
  "blocks/performance-report": dynamic(() =>
    import("./blocks/performance-report.preview").then((m) => m.PerformanceReportPreview),
  ),
  "motion/textarea": dynamic(() =>
    import("./motion/textarea.preview").then((m) => m.TextareaPreview),
  ),
  "motion/inline-edit": dynamic(() =>
    import("./motion/inline-edit.preview").then((m) => m.InlineEditPreview),
  ),
  "motion/toggle-group": dynamic(() =>
    import("./motion/toggle-group.preview").then((m) => m.ToggleGroupPreview),
  ),
  "motion/card": dynamic(() =>
    import("./motion/card.preview").then((m) => m.CardPreview),
  ),
  "motion/scroll-area": dynamic(() =>
    import("./motion/scroll-area.preview").then((m) => m.ScrollAreaPreview),
  ),
  "motion/collapsible": dynamic(() =>
    import("./motion/collapsible.preview").then((m) => m.CollapsiblePreview),
  ),
  "motion/accordion": dynamic(() =>
    import("./motion/accordion.preview").then((m) => m.AccordionPreview),
  ),
  "motion/menubar": dynamic(() =>
    import("./motion/menubar.preview").then((m) => m.MenubarPreview),
  ),
  "motion/badge": dynamic(() =>
    import("./motion/badge.preview").then((m) => m.BadgePreview),
  ),
  "agents/model-selector": dynamic(() =>
    import("./agents/model-selector.preview").then((m) => m.ModelSelectorPreview),
  ),
  "agents/context-meter": dynamic(() =>
    import("./agents/context-meter.preview").then((m) => m.ContextMeterPreview),
  ),
  "agents/prompt-suggestions": dynamic(() =>
    import("./agents/prompt-suggestions.preview").then((m) => m.PromptSuggestionsPreview),
  ),
  "agents/message-actions": dynamic(() =>
    import("./agents/message-actions.preview").then((m) => m.MessageActionsPreview),
  ),
  "agents/branch-navigator": dynamic(() =>
    import("./agents/branch-navigator.preview").then((m) => m.BranchNavigatorPreview),
  ),
  "blocks/login-form": dynamic(() =>
    import("./blocks/login-form.preview").then((m) => m.LoginFormPreview),
  ),
  "blocks/settings-page": dynamic(() =>
    import("./blocks/settings-page.preview").then((m) => m.SettingsPagePreview),
  ),
  "blocks/contact-form": dynamic(() =>
    import("./blocks/contact-form.preview").then((m) => m.ContactFormPreview),
  ),
  "blocks/checkout": dynamic(() =>
    import("./blocks/checkout.preview").then((m) => m.CheckoutPreview),
  ),
  "blocks/invoice": dynamic(() =>
    import("./blocks/invoice.preview").then((m) => m.InvoicePreview),
  ),
  "blocks/onboarding-checklist": dynamic(() =>
    import("./blocks/onboarding-checklist.preview").then((m) => m.OnboardingChecklistPreview),
  ),
  "agents/conversation-history": dynamic(() =>
    import("./agents/conversation-history.preview").then((m) => m.ConversationHistoryPreview),
  ),
  "agents/artifact-panel": dynamic(() =>
    import("./agents/artifact-panel.preview").then((m) => m.ArtifactPanelPreview),
  ),
  "agents/voice-orb": dynamic(() =>
    import("./agents/voice-orb.preview").then((m) => m.VoiceOrbPreview),
  ),
  "blocks/status-page": dynamic(() =>
    import("./blocks/status-page.preview").then((m) => m.StatusPagePreview),
  ),
  "blocks/changelog": dynamic(() =>
    import("./blocks/changelog.preview").then((m) => m.ChangelogPreview),
  ),
  "blocks/roadmap": dynamic(() =>
    import("./blocks/roadmap.preview").then((m) => m.RoadmapPreview),
  ),
  "blocks/inbox-app": dynamic(() =>
    import("./blocks/inbox-app.preview").then((m) => m.InboxAppPreview),
  ),
  "blocks/music-player": dynamic(() =>
    import("./blocks/music-player.preview").then((m) => m.MusicPlayerPreview),
  ),
  "blocks/file-manager": dynamic(() =>
    import("./blocks/file-manager.preview").then((m) => m.FileManagerPreview),
  ),
  "blocks/dashboard-shell": dynamic(() =>
    import("./blocks/dashboard-shell.preview").then((m) => m.DashboardShellPreview),
  ),
  "blocks/comparison-table": dynamic(() =>
    import("./blocks/comparison-table.preview").then((m) => m.ComparisonTablePreview),
  ),
  "blocks/feature-section": dynamic(() =>
    import("./blocks/feature-section.preview").then((m) => m.FeatureSectionPreview),
  ),
  "blocks/blog-list": dynamic(() =>
    import("./blocks/blog-list.preview").then((m) => m.BlogListPreview),
  ),
};

export function getPreview(category: string, slug: string) {
  return previews[`${category}/${slug}`];
}
