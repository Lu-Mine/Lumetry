"use client";

import * as React from "react";
import {
  Badge,
  Button,
  Field,
  FieldDescription,
  FieldLabel,
  InlineMessage,
  Input,
  OtpInput,
  PasswordChecklist,
  PhoneInput,
  SearchBox,
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
  Switch,
  Textarea,
  useDeferredValidation,
  validatePhoneNumber,
  type InlineMessageTone,
  type InputProps,
  type OtpInputProps,
  type SearchBoxItem,
  type SelectTriggerProps,
  type SwitchProps,
  type ValidationMode,
} from "@lumetry/react";
import {
  ComponentShowcaseCard,
  ControlGroup,
  ControlPills,
  type ControlOption,
} from "../component-card";
import type { AccentPresetId } from "../../lib/catalog";

const INPUT_SIZE_OPTIONS: readonly ControlOption<
  NonNullable<InputProps["size"]>
>[] = [
  { value: "sm", label: "小" },
  { value: "default", label: "默认" },
  { value: "lg", label: "大" },
];

const SWITCH_SIZE_OPTIONS: readonly ControlOption<
  NonNullable<SwitchProps["size"]>
>[] = [
  { value: "sm", label: "小" },
  { value: "default", label: "默认" },
];

const VALIDATION_MODE_OPTIONS: readonly ControlOption<ValidationMode>[] = [
  { value: "blur", label: "失焦校验" },
  { value: "live", label: "停顿校验" },
];

const INLINE_MESSAGE_TONE_OPTIONS: readonly ControlOption<InlineMessageTone>[] =
  [
    { value: "error", label: "错误" },
    { value: "success", label: "成功" },
    { value: "warning", label: "警告" },
    { value: "muted", label: "中性" },
  ];

const OTP_LENGTH_OPTIONS: readonly ControlOption<"4" | "6">[] = [
  { value: "4", label: "4 位" },
  { value: "6", label: "6 位" },
];

const OTP_STATUS_OPTIONS: readonly ControlOption<
  NonNullable<OtpInputProps["status"]>
>[] = [
  { value: "default", label: "默认" },
  { value: "valid", label: "通过" },
  { value: "invalid", label: "错误" },
];

const REGION_ITEMS: Record<string, string> = {
  "cn-sh": "上海",
  "jp-tyo": "东京",
  sg: "新加坡",
  "us-sf": "旧金山",
};

const PHONE_PRESETS = [
  { label: "中国大陆 +86", digits: "8613800138000" },
  { label: "北美 +1", digits: "14155552671" },
  { label: "日本 +81", digits: "819012345678" },
  { label: "英国 +44", digits: "447700900077" },
] as const;

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatJsxProps(props: readonly string[], indent = "      "): string {
  return props.map((prop) => `${indent}${prop}`).join("\n");
}

function InputDemo({ accent }: { accent: AccentPresetId }) {
  const [size, setSize] =
    React.useState<NonNullable<InputProps["size"]>>("default");
  const [spotlight, setSpotlight] = React.useState(true);
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [value, setValue] = React.useState("");

  const usageCode = React.useMemo(() => {
    const props = ['type="email"', 'placeholder="name@example.com"'];
    if (size !== "default") props.push(`size="${size}"`);
    if (spotlight) props.push("spotlight");
    if (invalid) props.push("invalid");
    if (disabled) props.push("disabled");

    return [
      'import { Input } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      "    <Input",
      formatJsxProps(props),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [size, spotlight, invalid, disabled]);

  return (
    <ComponentShowcaseCard
      id="input"
      name="Input"
      label="输入框"
      note="可选指针跟随聚光灯边框"
      accent={accent}
      registryKey="input"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="尺寸">
            <ControlPills
              value={size}
              options={INPUT_SIZE_OPTIONS}
              onChange={setSize}
              ariaLabel="输入框尺寸"
            />
          </ControlGroup>
          <ControlGroup label="聚光灯边框">
            <Switch
              size="sm"
              checked={spotlight}
              onCheckedChange={setSpotlight}
              aria-label="聚光灯边框"
            />
          </ControlGroup>
          <ControlGroup label="错误态">
            <Switch
              size="sm"
              checked={invalid}
              onCheckedChange={setInvalid}
              aria-label="错误状态"
            />
          </ControlGroup>
          <ControlGroup label="禁用">
            <Switch
              size="sm"
              checked={disabled}
              onCheckedChange={setDisabled}
              aria-label="禁用状态"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="max-w-sm">
        <Input
          type="email"
          size={size}
          spotlight={spotlight}
          invalid={invalid}
          disabled={disabled}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="name@example.com"
          aria-label="邮箱地址"
        />
      </div>
    </ComponentShowcaseCard>
  );
}

function TextareaDemo({ accent }: { accent: AccentPresetId }) {
  const [spotlight, setSpotlight] = React.useState(true);
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [value, setValue] = React.useState("");

  const usageCode = React.useMemo(() => {
    const props = ['placeholder="输入项目说明"', "rows={3}"];
    if (spotlight) props.push("spotlight");
    if (invalid) props.push("invalid");
    if (disabled) props.push("disabled");

    return [
      'import { Textarea } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      "    <Textarea",
      formatJsxProps(props),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [spotlight, invalid, disabled]);

  return (
    <ComponentShowcaseCard
      id="textarea"
      name="Textarea"
      label="多行输入"
      accent={accent}
      registryKey="textarea"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="聚光灯边框">
            <Switch
              size="sm"
              checked={spotlight}
              onCheckedChange={setSpotlight}
              aria-label="聚光灯边框"
            />
          </ControlGroup>
          <ControlGroup label="错误态">
            <Switch
              size="sm"
              checked={invalid}
              onCheckedChange={setInvalid}
              aria-label="错误状态"
            />
          </ControlGroup>
          <ControlGroup label="禁用">
            <Switch
              size="sm"
              checked={disabled}
              onCheckedChange={setDisabled}
              aria-label="禁用状态"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="max-w-md">
        <Textarea
          spotlight={spotlight}
          invalid={invalid}
          disabled={disabled}
          value={value}
          onChange={(event) => setValue(event.target.value)}
          placeholder="输入项目说明"
          aria-label="项目说明"
          rows={3}
        />
      </div>
    </ComponentShowcaseCard>
  );
}

function FieldDemo({ accent }: { accent: AccentPresetId }) {
  const [mode, setMode] = React.useState<ValidationMode>("blur");
  const [tone, setTone] = React.useState<InlineMessageTone>("error");
  const [email, setEmail] = React.useState("");

  const emailValid = Boolean(email) && EMAIL_RE.test(email);
  const validation = useDeferredValidation({
    value: email,
    valid: emailValid,
    mode,
    debounceMs: 600,
  });

  const resolvedMessage = React.useMemo<{
    tone: InlineMessageTone;
    text: string | null;
  }>(() => {
    if (tone === "success") {
      return { tone: "success", text: "邮箱地址可用" };
    }
    if (tone === "warning") {
      return { tone: "warning", text: "该域名尚未完成验证" };
    }
    if (tone === "muted") {
      return { tone: "muted", text: "正在检查邮箱可用性" };
    }
    if (validation.showError) {
      return {
        tone: "error",
        text: email ? "请输入有效的邮箱地址" : "请输入工作邮箱",
      };
    }
    if (validation.showSuccess) {
      return { tone: "success", text: "邮箱格式有效" };
    }
    return { tone: "error", text: null };
  }, [tone, validation.showError, validation.showSuccess, email]);

  const usageCode = React.useMemo(() => {
    const sampleMessage =
      tone === "success"
        ? '"邮箱地址可用"'
        : tone === "warning"
          ? '"该域名尚未完成验证"'
          : tone === "muted"
            ? '"正在检查邮箱可用性"'
            : 'validation.showError ? "请输入有效的邮箱地址" : null';

    return [
      'import { useState } from "react";',
      "import {",
      "  Field,",
      "  FieldDescription,",
      "  FieldLabel,",
      "  InlineMessage,",
      "  Input,",
      "  useDeferredValidation,",
      '} from "@lumetry/react";',
      "",
      "export function Example() {",
      '  const [email, setEmail] = useState("");',
      "  const valid = /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email);",
      "  const validation = useDeferredValidation({",
      "    value: email,",
      "    valid,",
      `    mode: "${mode}",`,
      "  });",
      "",
      "  return (",
      "    <Field>",
      '      <FieldLabel required htmlFor="work-email">工作邮箱</FieldLabel>',
      "      <Input",
      '        id="work-email"',
      '        type="email"',
      "        value={email}",
      "        invalid={validation.showError}",
      "        onFocus={validation.onFocus}",
      "        onBlur={validation.onBlur}",
      "        onChange={(e) => {",
      "          setEmail(e.target.value);",
      "          validation.onValueChange();",
      "        }}",
      '        placeholder="name@example.com"',
      "      />",
      `      <FieldDescription>${mode === "blur" ? "失焦或提交后校验" : "输入停顿后自动校验"}</FieldDescription>`,
      `      <InlineMessage tone="${tone}" message={${sampleMessage}} />`,
      "    </Field>",
      "  );",
      "}",
    ].join("\n");
  }, [mode, tone]);

  return (
    <ComponentShowcaseCard
      id="field"
      name="Field"
      label="表单字段与校验"
      note="含折叠提示条与延迟校验能力"
      accent={accent}
      registryKey="field"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="校验时机">
            <ControlPills
              value={mode}
              options={VALIDATION_MODE_OPTIONS}
              onChange={setMode}
              ariaLabel="校验时机"
            />
          </ControlGroup>
          <ControlGroup label="提示类型">
            <ControlPills
              value={tone}
              options={INLINE_MESSAGE_TONE_OPTIONS}
              onChange={setTone}
              ariaLabel="提示类型"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="max-w-sm space-y-3">
        <Field>
          <FieldLabel required htmlFor="demo-field-email">
            工作邮箱
          </FieldLabel>
          <Input
            id="demo-field-email"
            type="email"
            spotlight
            value={email}
            invalid={tone === "error" && validation.showError}
            onFocus={validation.onFocus}
            onBlur={validation.onBlur}
            onChange={(event) => {
              setEmail(event.target.value);
              if (tone !== "error") setTone("error");
              validation.onValueChange();
            }}
            placeholder="name@example.com"
          />
          <FieldDescription>
            {mode === "blur" ? "失焦或点击验证后反馈" : "输入停顿 600ms 后自动反馈"}
          </FieldDescription>
          <InlineMessage
            tone={resolvedMessage.tone}
            message={resolvedMessage.text}
          />
        </Field>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={() => {
              setTone("error");
              validation.validateNow();
            }}
          >
            验证
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => {
              setEmail("");
              setTone("error");
              validation.reset();
            }}
          >
            重置
          </Button>
        </div>
      </div>
    </ComponentShowcaseCard>
  );
}

function SelectDemo({ accent }: { accent: AccentPresetId }) {
  const [size, setSize] =
    React.useState<NonNullable<SelectTriggerProps["size"]>>("default");
  const [disabled, setDisabled] = React.useState(false);
  const [region, setRegion] = React.useState<string>("cn-sh");

  const usageCode = React.useMemo(() => {
    const selectProps = [
      "items={REGION_ITEMS}",
      `defaultValue="${region}"`,
      ...(disabled ? ["disabled"] : []),
    ];
    const triggerProps = [
      ...(size !== "default" ? [`size="${size}"`] : []),
      'className="w-48"',
    ];

    return [
      "import {",
      "  Select,",
      "  SelectContent,",
      "  SelectItem,",
      "  SelectTrigger,",
      "  SelectValue,",
      '} from "@lumetry/react";',
      "",
      "const REGION_ITEMS = {",
      '  "cn-sh": "上海",',
      '  "jp-tyo": "东京",',
      '  sg: "新加坡",',
      '  "us-sf": "旧金山",',
      "};",
      "",
      "export function Example() {",
      "  return (",
      "    <Select",
      formatJsxProps(selectProps),
      "    >",
      `      <SelectTrigger ${triggerProps.join(" ")}>`,
      '        <SelectValue placeholder="选择区域" />',
      "      </SelectTrigger>",
      "      <SelectContent>",
      '        <SelectItem value="cn-sh">上海</SelectItem>',
      '        <SelectItem value="jp-tyo">东京</SelectItem>',
      '        <SelectItem value="sg">新加坡</SelectItem>',
      '        <SelectItem value="us-sf">旧金山</SelectItem>',
      "      </SelectContent>",
      "    </Select>",
      "  );",
      "}",
    ].join("\n");
  }, [size, disabled, region]);

  return (
    <ComponentShowcaseCard
      id="select"
      name="Select"
      label="下拉选择"
      accent={accent}
      registryKey="select"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="尺寸">
            <ControlPills
              value={size}
              options={INPUT_SIZE_OPTIONS}
              onChange={setSize}
              ariaLabel="下拉选择尺寸"
            />
          </ControlGroup>
          <ControlGroup label="禁用">
            <Switch
              size="sm"
              checked={disabled}
              onCheckedChange={setDisabled}
              aria-label="禁用状态"
            />
          </ControlGroup>
        </>
      }
    >
      <Select
        items={REGION_ITEMS}
        value={region}
        onValueChange={(next) => {
          if (next) setRegion(next);
        }}
        disabled={disabled}
      >
        <SelectTrigger size={size} className="w-48" aria-label="部署区域">
          <SelectValue placeholder="选择区域" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            <SelectLabel>部署区域</SelectLabel>
            {Object.entries(REGION_ITEMS).map(([val, label]) => (
              <SelectItem key={val} value={val}>
                {label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </ComponentShowcaseCard>
  );
}

function SwitchDemo({ accent }: { accent: AccentPresetId }) {
  const [size, setSize] =
    React.useState<NonNullable<SwitchProps["size"]>>("default");
  const [disabled, setDisabled] = React.useState(false);
  const [checked, setChecked] = React.useState(true);

  const usageCode = React.useMemo(() => {
    const props = [`checked={${checked}}`];
    if (size !== "default") props.push(`size="${size}"`);
    if (disabled) props.push("disabled");
    props.push("onCheckedChange={setChecked}");

    return [
      'import { Switch } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      "    <Switch",
      formatJsxProps(props),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [size, checked, disabled]);

  return (
    <ComponentShowcaseCard
      id="switch"
      name="Switch"
      label="开关"
      accent={accent}
      registryKey="switch"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="尺寸">
            <ControlPills
              value={size}
              options={SWITCH_SIZE_OPTIONS}
              onChange={setSize}
              ariaLabel="开关尺寸"
            />
          </ControlGroup>
          <ControlGroup label="禁用">
            <Switch
              size="sm"
              checked={disabled}
              onCheckedChange={setDisabled}
              aria-label="禁用状态"
            />
          </ControlGroup>
        </>
      }
    >
      <label className="inline-flex cursor-pointer items-center gap-2.5 text-sm text-ink select-none">
        <Switch
          size={size}
          checked={checked}
          onCheckedChange={setChecked}
          disabled={disabled}
          aria-label="消息通知"
        />
        <span>{checked ? "消息通知：已开启" : "消息通知：已关闭"}</span>
      </label>
    </ComponentShowcaseCard>
  );
}

function OtpInputDemo({ accent }: { accent: AccentPresetId }) {
  const [length, setLength] = React.useState<4 | 6>(6);
  const [uppercase, setUppercase] = React.useState(false);
  const [status, setStatus] =
    React.useState<NonNullable<OtpInputProps["status"]>>("default");
  const [disabled, setDisabled] = React.useState(false);
  const [value, setValue] = React.useState("4829");

  const pattern = uppercase ? /[A-Z0-9]/ : /\d/;

  const handleLengthChange = (next: "4" | "6") => {
    const parsed = next === "4" ? 4 : 6;
    setLength(parsed);
    setValue((prev) => prev.slice(0, parsed));
  };

  const handleUppercaseChange = (next: boolean) => {
    setUppercase(next);
    if (!next) {
      setValue((prev) => prev.replace(/\D/g, "").slice(0, length));
    } else {
      setValue((prev) => prev.toUpperCase().slice(0, length));
    }
  };

  const usageCode = React.useMemo(() => {
    const props = [
      `length={${length}}`,
      `pattern={${uppercase ? "/[A-Z0-9]/" : "/\\d/"}}`,
    ];
    if (uppercase) {
      props.push("uppercase");
      props.push('inputMode="text"');
    }
    if (status !== "default") props.push(`status="${status}"`);
    if (disabled) props.push("disabled");
    props.push("value={code}");
    props.push("onChange={setCode}");

    return [
      'import { OtpInput } from "@lumetry/react";',
      "",
      "export function Example() {",
      "  return (",
      "    <OtpInput",
      formatJsxProps(props),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [length, uppercase, status, disabled]);

  return (
    <ComponentShowcaseCard
      id="otp-input"
      name="OtpInput"
      label="验证码输入"
      note="支持可变位数、粘贴填充与大写邀请码"
      accent={accent}
      registryKey="otp-input"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="位数">
            <ControlPills
              value={String(length) as "4" | "6"}
              options={OTP_LENGTH_OPTIONS}
              onChange={handleLengthChange}
              ariaLabel="验证码位数"
            />
          </ControlGroup>
          <ControlGroup label="字母邀请码">
            <Switch
              size="sm"
              checked={uppercase}
              onCheckedChange={handleUppercaseChange}
              aria-label="大写字母数字模式"
            />
          </ControlGroup>
          <ControlGroup label="校验状态">
            <ControlPills
              value={status}
              options={OTP_STATUS_OPTIONS}
              onChange={setStatus}
              ariaLabel="验证码状态"
            />
          </ControlGroup>
          <ControlGroup label="禁用">
            <Switch
              size="sm"
              checked={disabled}
              onCheckedChange={setDisabled}
              aria-label="禁用状态"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="space-y-3">
        <OtpInput
          length={length}
          value={value}
          onChange={setValue}
          pattern={pattern}
          uppercase={uppercase}
          inputMode={uppercase ? "text" : "numeric"}
          status={status}
          disabled={disabled}
          ariaLabel={uppercase ? "邀请码" : "验证码"}
        />

        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="outline" className="lm-tabular font-mono">
            {value || "—"} ({value.length}/{length})
          </Badge>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled || !value}
            onClick={() => setValue("")}
          >
            清空
          </Button>
        </div>
      </div>
    </ComponentShowcaseCard>
  );
}

function PhoneInputDemo({ accent }: { accent: AccentPresetId }) {
  const [invalid, setInvalid] = React.useState(false);
  const [disabled, setDisabled] = React.useState(false);
  const [digits, setDigits] = React.useState("8613800138000");

  const validation = React.useMemo(
    () => (digits ? validatePhoneNumber(digits) : null),
    [digits],
  );

  const usageCode = React.useMemo(() => {
    const props = ["value={digits}", "onChange={setDigits}"];
    if (invalid) props.push("invalid");
    if (disabled) props.push("disabled");

    return [
      'import { useState } from "react";',
      'import { PhoneInput, validatePhoneNumber } from "@lumetry/react";',
      "",
      "export function Example() {",
      '  const [digits, setDigits] = useState("8613800138000");',
      "  const result = validatePhoneNumber(digits);",
      "",
      "  return (",
      "    <PhoneInput",
      formatJsxProps(props),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [invalid, disabled]);

  return (
    <ComponentShowcaseCard
      id="phone-input"
      name="PhoneInput"
      label="国际手机号"
      note="区号识别、幽灵掩码与格式校验"
      accent={accent}
      registryKey="phone-input"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="错误态">
            <Switch
              size="sm"
              checked={invalid}
              onCheckedChange={setInvalid}
              aria-label="错误状态"
            />
          </ControlGroup>
          <ControlGroup label="禁用">
            <Switch
              size="sm"
              checked={disabled}
              onCheckedChange={setDisabled}
              aria-label="禁用状态"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="max-w-sm space-y-3">
        <PhoneInput
          value={digits}
          onChange={(next) => setDigits(next)}
          invalid={invalid}
          disabled={disabled}
          ariaLabel="手机号码"
        />

        <div className="flex flex-wrap items-center gap-1.5">
          {PHONE_PRESETS.map((preset) => (
            <Button
              key={preset.label}
              type="button"
              size="sm"
              variant="outline"
              className="lm-tabular"
              disabled={disabled}
              onClick={() => setDigits(preset.digits)}
            >
              {preset.label}
            </Button>
          ))}
          <Button
            type="button"
            size="sm"
            variant="ghost"
            disabled={disabled || !digits}
            onClick={() => setDigits("")}
          >
            清空
          </Button>
          {!digits ? (
            <Badge variant="outline">未输入</Badge>
          ) : validation?.valid ? (
            <Badge variant="success" className="lm-tabular font-mono">
              {validation.normalized}
            </Badge>
          ) : (
            <Badge variant="destructive">格式无效</Badge>
          )}
        </div>
      </div>
    </ComponentShowcaseCard>
  );
}

function PasswordChecklistDemo({ accent }: { accent: AccentPresetId }) {
  const [showError, setShowError] = React.useState(true);
  const [password, setPassword] = React.useState("lumetry");

  const usageCode = React.useMemo(() => {
    const checklistLine = showError
      ? "      <PasswordChecklist value={password} showError />"
      : "      <PasswordChecklist value={password} showError={false} />";

    return [
      'import { useState } from "react";',
      'import { Input, PasswordChecklist } from "@lumetry/react";',
      "",
      "export function Example() {",
      '  const [password, setPassword] = useState("");',
      "",
      "  return (",
      '    <div className="space-y-2">',
      "      <Input",
      '        type="password"',
      "        value={password}",
      "        onChange={(e) => setPassword(e.target.value)}",
      '        placeholder="输入密码"',
      "      />",
      checklistLine,
      "    </div>",
      "  );",
      "}",
    ].join("\n");
  }, [showError]);

  return (
    <ComponentShowcaseCard
      id="password-checklist"
      name="PasswordChecklist"
      label="密码规则清单"
      note="可传入自定义规则数组实时反馈"
      accent={accent}
      registryKey="password-checklist"
      usageCode={usageCode}
      controls={
        <ControlGroup label="标红未通过项">
          <Switch
            size="sm"
            checked={showError}
            onCheckedChange={setShowError}
            aria-label="未通过项错误样式"
          />
        </ControlGroup>
      }
    >
      <div className="max-w-sm space-y-2">
        <Input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="输入密码"
          aria-label="密码"
        />
        <PasswordChecklist value={password} showError={showError} />
      </div>
    </ComponentShowcaseCard>
  );
}

const SEARCH_DEMO_ITEMS: readonly SearchBoxItem[] = [
  {
    id: "toast",
    label: "通知提示",
    meta: "Toast",
    description: "操作后自动弹出并消失的轻提示",
  },
  {
    id: "dialog",
    label: "弹窗 / 抽屉",
    meta: "Dialog",
    description: "需要确认或填表的居中弹窗与底部抽屉",
  },
  {
    id: "tooltip",
    label: "文字提示",
    meta: "Tooltip",
    description: "鼠标悬停时出现的简短说明",
  },
  {
    id: "popover",
    label: "浮层",
    meta: "Popover",
    description: "点击按钮展开的气泡面板",
  },
  {
    id: "otp-input",
    label: "验证码输入",
    meta: "OtpInput",
    description: "分格输入短信验证码或邀请码",
  },
];

function SearchBoxDemo({ accent }: { accent: AccentPresetId }) {
  const [size, setSize] =
    React.useState<NonNullable<InputProps["size"]>>("default");
  const [spotlight, setSpotlight] = React.useState(true);
  const [showShortcut, setShowShortcut] = React.useState(true);
  const [query, setQuery] = React.useState("");
  const [selected, setSelected] = React.useState<SearchBoxItem | null>(null);

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return SEARCH_DEMO_ITEMS.filter((item) =>
      `${item.label} ${item.meta ?? ""} ${item.description ?? ""}`
        .toLowerCase()
        .includes(q),
    );
  }, [query]);

  const usageCode = React.useMemo(() => {
    const props = [
      'value={query}',
      'onValueChange={setQuery}',
      'results={filtered}',
      'onSelect={(item) => console.log(item.id)}',
      'placeholder="搜组件名，如「提示」"',
    ];
    if (size !== "sm") props.push(`size="${size}"`);
    if (!spotlight) props.push("spotlight={false}");
    if (!showShortcut) props.push("shortcutLabel={false}");

    return [
      'import { SearchBox } from "@lumetry/react";',
      "",
      "export function Example() {",
      '  const [query, setQuery] = React.useState("");',
      "  const filtered = items.filter((item) => item.label.includes(query));",
      "  return (",
      "    <SearchBox",
      formatJsxProps(props),
      "    />",
      "  );",
      "}",
    ].join("\n");
  }, [showShortcut, size, spotlight]);

  return (
    <ComponentShowcaseCard
      id="search-box"
      name="SearchBox"
      label="搜索框"
      note="内置锚定下拉浮窗、上下键导航、清空按钮与空态建议词，匹配策略由外部传入"
      accent={accent}
      registryKey="search-box"
      usageCode={usageCode}
      controls={
        <>
          <ControlGroup label="尺寸">
            <ControlPills
              value={size}
              options={INPUT_SIZE_OPTIONS}
              onChange={setSize}
              ariaLabel="搜索框尺寸"
            />
          </ControlGroup>
          <ControlGroup label="聚光灯">
            <Switch
              size="sm"
              checked={spotlight}
              onCheckedChange={setSpotlight}
              aria-label="开启搜索框聚光灯"
            />
          </ControlGroup>
          <ControlGroup label="快捷键徽章">
            <Switch
              size="sm"
              checked={showShortcut}
              onCheckedChange={setShowShortcut}
              aria-label="显示搜索框快捷键徽章"
            />
          </ControlGroup>
        </>
      }
    >
      <div className="max-w-md space-y-2.5">
        <SearchBox
          value={query}
          onValueChange={setQuery}
          results={filtered}
          onSelect={(item) => setSelected(item)}
          suggestions={["提示", "弹窗", "验证码"]}
          placeholder="搜示例条目，如「提示」"
          ariaLabel="示例搜索框"
          size={size}
          spotlight={spotlight}
          shortcutLabel={showShortcut ? "⌘K" : false}
        />
        {selected ? (
          <p className="text-xs text-muted">
            已选择：{selected.label}（
            <span className="font-mono">{selected.meta}</span>）
          </p>
        ) : null}
      </div>
    </ComponentShowcaseCard>
  );
}

export function FormsDemos({
  accent,
  visibleIds,
}: {
  accent: AccentPresetId;
  visibleIds: ReadonlySet<string>;
}) {
  return (
    <>
      {visibleIds.has("input") ? <InputDemo accent={accent} /> : null}
      {visibleIds.has("search-box") ? <SearchBoxDemo accent={accent} /> : null}
      {visibleIds.has("textarea") ? <TextareaDemo accent={accent} /> : null}
      {visibleIds.has("field") ? <FieldDemo accent={accent} /> : null}
      {visibleIds.has("select") ? <SelectDemo accent={accent} /> : null}
      {visibleIds.has("switch") ? <SwitchDemo accent={accent} /> : null}
      {visibleIds.has("otp-input") ? <OtpInputDemo accent={accent} /> : null}
      {visibleIds.has("phone-input") ? <PhoneInputDemo accent={accent} /> : null}
      {visibleIds.has("password-checklist") ? (
        <PasswordChecklistDemo accent={accent} />
      ) : null}
    </>
  );
}
