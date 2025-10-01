"use client";
import { useState, ChangeEvent, FormEvent } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select';
import { User, ConfigUpdate } from '@/payload-types';

interface ObjectField {
  objectName: string;
}

interface TargetConfig {
  configType: string;
  configName: string;
  objects: ObjectField[];
}

interface FormState {
  title: string;
  desiredDate: string;
  targetConfigs: TargetConfig[];
}

interface AddUpdateFormProps {
  user: User;
  onSuccess: (newUpdate: ConfigUpdate) => void;
}

const configTypeOptions = [
  { label: 'Основная конфигурация', value: 'main' },
  { label: 'Расширение', value: 'extension' },
];

function TargetConfigFields({ value, onChange, onRemove }: {
  value: TargetConfig;
  onChange: (val: TargetConfig) => void;
  onRemove: () => void;
}) {
  const handleConfigTypeChange = (val: string) => {
    onChange({ ...value, configType: val });
  };
  const handleConfigNameChange = (e: ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, configName: e.target.value });
  };
  const handleObjectChange = (idx: number, obj: ObjectField) => {
    const newObjects = value.objects.map((o, i) => (i === idx ? obj : o));
    onChange({ ...value, objects: newObjects });
  };
  const addObject = () => {
    onChange({ ...value, objects: [...(value.objects || []), { objectName: '' }] });
  };
  const removeObject = (idx: number) => {
    onChange({ ...value, objects: value.objects.filter((_, i) => i !== idx) });
  };
  return (
    <Card className="mb-4">
      <CardContent className="pt-4 pb-2">
        <div className="mb-4 text-muted-foreground">
          {/* <Label className="mb-1 block">Тип конфигурации *</Label> */}
          <Select value={value.configType} onValueChange={handleConfigTypeChange} required>
            <SelectTrigger>
              <SelectValue placeholder="Выберите тип" />
            </SelectTrigger>
            <SelectContent>
              {configTypeOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="mb-4">
          {/* <Label className="mb-1 block" htmlFor="configName">Имя конфигурации/расширения *</Label> */}
          <Input
            id="configName"
            name="configName"
            value={value.configName}
            onChange={handleConfigNameChange}
            required
            placeholder="Имя конфигурации/расширения *"
          />
        </div>
        <div className="mb-2">
          {/* <Label className="mb-1 block">Объекты *</Label> */}
          {(value.objects || []).map((obj, idx) => (
            <div key={idx} className="flex gap-2 mb-2">
              <Input
                placeholder="Имя объекта"
                value={obj.objectName}
                onChange={e => handleObjectChange(idx, { ...obj, objectName: e.target.value })}
                required
              />
              <Button type="button" variant="secondary" size="sm" className="text-red-600" onClick={() => removeObject(idx)}>
                Удалить
              </Button>
            </div>
          ))}
          <Button type="button" variant="secondary" className='text-muted-foreground' size="sm" onClick={addObject}>
            Добавить объект
          </Button>
        </div>
        <Button type="button" variant="secondary" size="sm" className="mt-2 text-red-600" onClick={onRemove}>
          Удалить конфигурацию
        </Button>
      </CardContent>
    </Card>
  );
}

export default function AddUpdateForm({ user, onSuccess }: AddUpdateFormProps) {
  const [form, setForm] = useState<FormState>({
    title: '',
    desiredDate: '',
    targetConfigs: [
      { configType: '', configName: '', objects: [{ objectName: '' }] },
    ],
  });
  const [status, setStatus] = useState<string>('');
  const [error, setError] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleTargetConfigChange = (idx: number, value: TargetConfig) => {
    const newConfigs = form.targetConfigs.map((c, i) => (i === idx ? value : c));
    setForm({ ...form, targetConfigs: newConfigs });
  };
  const addTargetConfig = () => {
    setForm({
      ...form,
      targetConfigs: [
        ...form.targetConfigs,
        { configType: '', configName: '', objects: [{ objectName: '' }] },
      ],
    });
  };
  const removeTargetConfig = (idx: number) => {
    setForm({
      ...form,
      targetConfigs: form.targetConfigs.filter((_, i) => i !== idx),
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setStatus('');
    setError('');
    try {
      const res = await fetch('/api/config-updates', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        const data = await res.json();
        setStatus('Заявка успешно отправлена!');
        setForm({
          title: '',
          desiredDate: '',
          targetConfigs: [
            { configType: '', configName: '', objects: [{ objectName: '' }] },
          ],
        });
        onSuccess(data?.doc || data); // Возвращаем новую заявку в список
      } else {
        const data = await res.json();
        setError(data?.errors?.[0]?.message || 'Ошибка отправки');
      }
    } catch (err) {
      setError('Ошибка сети или сервера');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-8">
      <CardHeader>
        <CardTitle>Добавить заявку</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            {/* <Label htmlFor="title">Краткое описание изменений *</Label> */}
            <Input
              id="title"
              name="title"
              value={form.title}
              onChange={handleChange}
              required
              placeholder="Краткое описание изменений *"
            />
          </div>
          <div>
            {/* <Label htmlFor="desiredDate">Желаемый срок внесения *</Label> */}
            <Input
              id="desiredDate"
              name="desiredDate"
              type="date"
              value={form.desiredDate}
              onChange={handleChange}
              required
              placeholder="дд.мм.гггг"
              className='text-muted-foreground bg-muted'

            />
          </div>
          <div>
            {/* <Label>Целевые конфигурации *</Label> */}
            {form.targetConfigs.map((cfg, idx) => (
              <TargetConfigFields
                key={idx}
                value={cfg}
                onChange={(val: TargetConfig) => handleTargetConfigChange(idx, val)}
                onRemove={() => removeTargetConfig(idx)}
              />
            ))}
            <Button type="button" variant="secondary" className='text-muted-foreground' size="sm" onClick={addTargetConfig}>
              Добавить конфигурацию
            </Button>
          </div>
          {error && <div className="text-red-600 text-sm">{error}</div>}
          {status && <div className="text-green-600 text-sm">{status}</div>}
          <Button type="submit" variant="default" disabled={loading}>
            {loading ? 'Отправка...' : 'Отправить заявку'}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
} 