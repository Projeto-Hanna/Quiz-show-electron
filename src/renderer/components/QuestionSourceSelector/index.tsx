import {
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  forwardRef,
  type ChangeEvent,
} from 'react';
import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Box,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Paper,
  Radio,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';

import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  Copy,
  Download,
  ListChecks,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
} from 'lucide-react';

import { Button } from '../Button';
import { CARD_RADIUS, PRIMARY_BADGE_GRADIENT } from '../../utils/glassStyles';
import { sanitizeQuestions } from '../../utils/sanitizeQuestions';
import { Subtitle } from '../Subtitle';
import { Text } from '../Text';
import { DEFAULT_QUESTIONS } from '../../utils/defaultQuestions';
import type { Question } from '../../types';

export type EditableQuestion = {
  id: string;
  question: string;
  options: string[];
  answer: number;
};

export interface QuestionSourceSelectorHandle {
  validateAndFocus: () => Question[] | null;
}

interface QuestionSourceSelectorProps {
  initialQuestions?: Question[];
  onError: (message: string) => void;
  onSuccess: (message: string) => void;
  disabled?: boolean;
}

const MAX_QUESTIONS = 100;
const MAX_OPTIONS_PER_QUESTION = 6;
const MAX_QUESTION_LENGTH = 500;
const MAX_OPTION_LENGTH = 200;
const OPTION_COUNTER_THRESHOLD = 150;

let idCounter = 0;
const nextId = () => `q-${Date.now()}-${++idCounter}`;

const toEditable = (questions: Question[]): EditableQuestion[] =>
  questions.map((q) => ({
    id: nextId(),
    question: q.question,
    options: [...q.options],
    answer: q.answer,
  }));

const toPlainQuestions = (editable: EditableQuestion[]): Question[] =>
  editable.map(({ question, options, answer }) => ({
    question,
    options,
    answer,
  }));

const createEmptyQuestion = (): EditableQuestion => ({
  id: nextId(),
  question: '',
  options: ['', ''],
  answer: 0,
});

interface QuestionValidation {
  questionError?: string;
  questionTooLong: boolean;
  optionErrors: Record<number, string>;
  optionTooLong: Record<number, boolean>;
  hasError: boolean;
}

const validateQuestion = (q: EditableQuestion): QuestionValidation => {
  const optionErrors: Record<number, string> = {};
  const optionTooLong: Record<number, boolean> = {};
  let questionError: string | undefined;
  let questionTooLong = false;

  const trimmedQ = q.question.trim();
  if (trimmedQ.length === 0) {
    questionError = 'A pergunta não pode estar vazia.';
  } else if (trimmedQ.length > MAX_QUESTION_LENGTH) {
    questionTooLong = true;
    questionError = `Máximo de ${MAX_QUESTION_LENGTH} caracteres (${trimmedQ.length}/${MAX_QUESTION_LENGTH}).`;
  }

  q.options.forEach((opt, idx) => {
    const trimmedOpt = opt.trim();
    if (trimmedOpt.length === 0) {
      optionErrors[idx] = 'A opção não pode estar vazia.';
    } else if (trimmedOpt.length > MAX_OPTION_LENGTH) {
      optionTooLong[idx] = true;
      optionErrors[idx] =
        `Máximo de ${MAX_OPTION_LENGTH} caracteres (${trimmedOpt.length}/${MAX_OPTION_LENGTH}).`;
    }
  });

  const hasError =
    Boolean(questionError) || Object.keys(optionErrors).length > 0;

  return {
    questionError,
    questionTooLong,
    optionErrors,
    optionTooLong,
    hasError,
  };
};

export const QuestionSourceSelector = forwardRef<
  QuestionSourceSelectorHandle,
  QuestionSourceSelectorProps
>(({ initialQuestions, onError, onSuccess, disabled = false }, ref) => {
  const [editorQuestions, setEditorQuestions] = useState<EditableQuestion[]>(
    () =>
      toEditable(
        initialQuestions && initialQuestions.length > 0
          ? initialQuestions
          : DEFAULT_QUESTIONS,
      ),
  );
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const [showValidation, setShowValidation] = useState(false);
  const [isDirty, setIsDirty] = useState(false);

  const [pendingImport, setPendingImport] = useState<Question[] | null>(null);
  const [confirmResetDefault, setConfirmResetDefault] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const validations = useMemo(
    () => editorQuestions.map(validateQuestion),
    [editorQuestions],
  );

  const errorCount = useMemo(
    () => validations.filter((v) => v.hasError).length,
    [validations],
  );

  const updateList = (
    updater: (prev: EditableQuestion[]) => EditableQuestion[],
    markDirty = true,
  ) => {
    setEditorQuestions((prev) => updater(prev));
    if (markDirty) setIsDirty(true);
  };

  useImperativeHandle(ref, () => ({
    validateAndFocus: () => {
      setShowValidation(true);
      const firstInvalidIndex = validations.findIndex((v) => v.hasError);
      if (firstInvalidIndex !== -1) {
        const targetId = editorQuestions[firstInvalidIndex].id;
        setExpandedIds((prev) => ({ ...prev, [targetId]: true }));
        setTimeout(() => {
          cardRefs.current[targetId]?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          });
        }, 60);
        return null;
      }

      try {
        return sanitizeQuestions(toPlainQuestions(editorQuestions));
      } catch (err) {
        onError(err instanceof Error ? err.message : 'Perguntas inválidas.');
        return null;
      }
    },
  }));

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleLoadDefaultClick = () => {
    if (isDirty) {
      setConfirmResetDefault(true);
      return;
    }
    applyDefaultQuestions();
  };

  const applyDefaultQuestions = () => {
    setEditorQuestions(toEditable(DEFAULT_QUESTIONS));
    setExpandedIds({});
    setShowValidation(false);
    setIsDirty(false);
    setConfirmResetDefault(false);
    onSuccess(
      `Perguntas padrão carregadas (${DEFAULT_QUESTIONS.length} perguntas).`,
    );
  };

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    try {
      const raw = await file.text();
      const parsed = JSON.parse(raw) as unknown;
      const loaded = sanitizeQuestions(parsed);

      if (!isDirty) {
        setEditorQuestions(toEditable(loaded));
        setExpandedIds({});
        setShowValidation(false);
        setIsDirty(true);
        onSuccess(`${loaded.length} pergunta(s) importada(s) do JSON.`);
      } else {
        setPendingImport(loaded);
      }
    } catch (error) {
      onError(
        error instanceof Error
          ? error.message
          : 'Não foi possível ler o arquivo JSON.',
      );
    }
  };

  const handleImportReplace = () => {
    if (!pendingImport) return;
    setEditorQuestions(toEditable(pendingImport));
    setExpandedIds({});
    setShowValidation(false);
    setIsDirty(true);
    onSuccess(
      `${pendingImport.length} pergunta(s) substituíram a lista atual.`,
    );
    setPendingImport(null);
  };

  const handleImportMerge = () => {
    if (!pendingImport) return;
    const remaining = MAX_QUESTIONS - editorQuestions.length;
    if (remaining <= 0) {
      onError(
        `Limite máximo de ${MAX_QUESTIONS} perguntas atingido. Remova algumas antes de adicionar.`,
      );
      setPendingImport(null);
      return;
    }
    const toAdd = pendingImport.slice(0, remaining);
    setEditorQuestions((prev) => [...prev, ...toEditable(toAdd)]);
    setIsDirty(true);
    if (toAdd.length < pendingImport.length) {
      onSuccess(
        `${toAdd.length} de ${pendingImport.length} pergunta(s) adicionadas (limite de ${MAX_QUESTIONS} atingido).`,
      );
    } else {
      onSuccess(`${toAdd.length} pergunta(s) adicionada(s) ao final.`);
    }
    setPendingImport(null);
  };

  const downloadFormAsJson = async () => {
    if (isExporting) return;

    setShowValidation(true);
    const firstInvalidIndex = validations.findIndex((v) => v.hasError);
    if (firstInvalidIndex !== -1) {
      const targetId = editorQuestions[firstInvalidIndex].id;
      setExpandedIds((prev) => ({ ...prev, [targetId]: true }));
      setTimeout(() => {
        cardRefs.current[targetId]?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }, 60);
      onError('Corrija as perguntas destacadas antes de exportar o JSON.');
      return;
    }

    setIsExporting(true);
    try {
      const loaded = sanitizeQuestions(toPlainQuestions(editorQuestions));
      const json = JSON.stringify(loaded, null, 2);

      if (window.electron?.saveJsonFile) {
        const result = await window.electron.saveJsonFile(
          json,
          'questions.json',
        );
        if (result.canceled) return;
        onSuccess(
          `Arquivo ${result.fileName || 'questions.json'} exportado com sucesso!`,
        );
        return;
      }

      if (window.showSaveFilePicker) {
        const handle = await window.showSaveFilePicker({
          suggestedName: 'questions.json',
          types: [
            {
              description: 'Arquivo JSON',
              accept: { 'application/json': ['.json'] },
            },
          ],
        });
        const writable = await handle.createWritable();
        await writable.write(json);
        await writable.close();
        onSuccess(
          `Arquivo ${handle.name || 'questions.json'} exportado com sucesso!`,
        );
        return;
      }

      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'questions.json';
      link.click();
      URL.revokeObjectURL(url);
      onSuccess('Download do arquivo questions.json iniciado!');
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') {
        return;
      }
      onError(
        error instanceof Error ? error.message : 'Falha ao exportar JSON.',
      );
    } finally {
      setIsExporting(false);
    }
  };

  const updateQuestionText = (id: string, value: string) => {
    updateList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, question: value } : item,
      ),
    );
  };

  const updateOptionText = (id: string, optionIndex: number, value: string) => {
    updateList((prev) =>
      prev.map((item) =>
        item.id === id
          ? {
              ...item,
              options: item.options.map((opt, idx) =>
                idx === optionIndex ? value : opt,
              ),
            }
          : item,
      ),
    );
  };

  const setCorrectAnswer = (id: string, answerIndex: number) => {
    updateList((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, answer: answerIndex } : item,
      ),
    );
  };

  const addOption = (id: string) => {
    updateList((prev) =>
      prev.map((item) =>
        item.id === id && item.options.length < MAX_OPTIONS_PER_QUESTION
          ? { ...item, options: [...item.options, ''] }
          : item,
      ),
    );
  };

  const removeOption = (id: string, optionIndex: number) => {
    updateList((prev) =>
      prev.map((item) => {
        if (item.id !== id || item.options.length <= 2) return item;
        const nextOptions = item.options.filter(
          (_, idx) => idx !== optionIndex,
        );
        let nextAnswer = item.answer;
        if (optionIndex < item.answer) {
          nextAnswer = item.answer - 1;
        } else if (optionIndex === item.answer) {
          nextAnswer = 0;
        } else if (nextAnswer >= nextOptions.length) {
          nextAnswer = nextOptions.length - 1;
        }
        return { ...item, options: nextOptions, answer: nextAnswer };
      }),
    );
  };

  const addQuestion = () => {
    if (editorQuestions.length >= MAX_QUESTIONS) return;
    const newQ = createEmptyQuestion();
    updateList((prev) => [...prev, newQ]);
    setExpandedIds((prev) => ({ ...prev, [newQ.id]: true }));
    setTimeout(() => {
      cardRefs.current[newQ.id]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 60);
  };

  const duplicateQuestion = (index: number) => {
    if (editorQuestions.length >= MAX_QUESTIONS) return;
    const source = editorQuestions[index];
    const copy: EditableQuestion = {
      id: nextId(),
      question: source.question,
      options: [...source.options],
      answer: source.answer,
    };
    updateList((prev) => [
      ...prev.slice(0, index + 1),
      copy,
      ...prev.slice(index + 1),
    ]);
    setExpandedIds((prev) => ({ ...prev, [copy.id]: true }));
    setTimeout(() => {
      cardRefs.current[copy.id]?.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
      });
    }, 60);
  };

  const moveQuestion = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= editorQuestions.length) return;
    updateList((prev) => {
      const next = [...prev];
      const [moved] = next.splice(index, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
  };

  const removeQuestion = (id: string) => {
    if (editorQuestions.length <= 1) return;
    updateList((prev) => prev.filter((q) => q.id !== id));
    setExpandedIds((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  return (
    <Paper
      elevation={3}
      sx={{
        width: '100%',
        paddingX: { xs: 2, sm: 3, md: 5 },
        paddingY: { xs: 2.5, sm: 3.5 },
        borderRadius: CARD_RADIUS,
        boxSizing: 'border-box',
      }}
    >
      <Stack spacing={2.5}>
        <Box display="flex" flexDirection="column" gap={1.5} textAlign="center">
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            justifyContent="center"
          >
            <Box
              sx={{
                width: 44,
                height: 44,
                flexShrink: 0,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                borderRadius: '50%',
                backgroundImage: PRIMARY_BADGE_GRADIENT,
                border: '2px solid rgba(255, 255, 255, 0.5)',
                color: '#ffffff',
                boxShadow: '0 6px 14px rgba(15, 23, 42, 0.16)',
              }}
            >
              <ListChecks size={22} />
            </Box>
            <Subtitle>Perguntas da Partida</Subtitle>
          </Stack>

          <Box display="flex" flexDirection="column" gap="10px">
            <Text variant="h5" color="text.secondary">
              Clique em uma pergunta para editar, adicione novas ou importe um
              arquivo JSON.
            </Text>
            <Stack
              direction="row"
              spacing={1.5}
              alignItems="center"
              justifyContent="center"
              flexWrap="wrap"
              useFlexGap
            >
              <Text variant="h5" fontWeight="bold" color="primary.main">
                Total atual: {editorQuestions.length} de {MAX_QUESTIONS}{' '}
                {editorQuestions.length === 1 ? 'pergunta' : 'perguntas'}.
              </Text>
              {showValidation && errorCount > 0 && (
                <Chip
                  size="small"
                  color="error"
                  icon={<AlertCircle size={14} />}
                  label={`${errorCount} com pendência(s)`}
                />
              )}
            </Stack>
          </Box>
        </Box>

        <Stack
          direction="row"
          spacing={1.5}
          flexWrap="wrap"
          useFlexGap
          justifyContent="center"
        >
          <Button
            size="small"
            fitContent
            disabled={disabled}
            icon={<RotateCcw size={16} />}
            onClick={handleLoadDefaultClick}
          >
            Carregar Padrão
          </Button>

          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleFileChange}
          />
          <Button
            size="small"
            fitContent
            disabled={disabled}
            icon={<Upload size={16} />}
            onClick={() => fileInputRef.current?.click()}
          >
            Importar JSON
          </Button>

          <Button
            size="small"
            fitContent
            disabled={disabled || isExporting}
            icon={<Download size={16} />}
            onClick={() => void downloadFormAsJson()}
          >
            Exportar JSON
          </Button>
        </Stack>

        <Stack
          spacing={1.5}
          sx={{
            maxHeight: { xs: '55vh', md: '60vh' },
            overflowY: 'auto',
            pr: 0.5,
            textAlign: 'left',
          }}
        >
          {editorQuestions.map((question, questionIndex) => {
            const validation = validations[questionIndex];
            const isExpanded = Boolean(expandedIds[question.id]);
            const hasVisibleError =
              (showValidation && validation.hasError) ||
              validation.questionTooLong ||
              Object.keys(validation.optionTooLong).length > 0;

            return (
              <Accordion
                key={question.id}
                ref={(el) => {
                  if (el) {
                    cardRefs.current[question.id] = el;
                  } else {
                    delete cardRefs.current[question.id];
                  }
                }}
                expanded={isExpanded}
                onChange={() => toggleExpand(question.id)}
                variant="outlined"
                disableGutters
                sx={{
                  borderRadius: 2,
                  overflow: 'hidden',
                  flexShrink: 0,
                  borderColor: hasVisibleError
                    ? 'error.main'
                    : isExpanded
                      ? 'color-mix(in srgb, var(--app-primary) 45%, transparent)'
                      : 'color-mix(in srgb, var(--app-primary) 16%, transparent)',
                  transition: 'border-color 0.2s ease',
                  '&:hover': {
                    borderColor: hasVisibleError
                      ? 'error.main'
                      : 'color-mix(in srgb, var(--app-primary) 45%, transparent)',
                  },
                  '&:before': { display: 'none' },
                }}
              >
                <AccordionSummary
                  expandIcon={
                    <ChevronDown size={20} color="var(--app-primary)" />
                  }
                  sx={{
                    px: { xs: 1.5, sm: 2 },
                    bgcolor: hasVisibleError
                      ? 'rgba(211, 47, 47, 0.04)'
                      : isExpanded
                        ? 'color-mix(in srgb, var(--app-primary) 4%, transparent)'
                        : 'color-mix(in srgb, var(--app-primary) 1.5%, transparent)',
                    '& .MuiAccordionSummary-content': {
                      minWidth: 0,
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 1,
                      mr: 1,
                      overflow: 'hidden',
                    },
                  }}
                >
                  <Stack
                    direction="row"
                    spacing={1.25}
                    alignItems="center"
                    sx={{ minWidth: 0, flex: 1 }}
                  >
                    <Chip
                      size="small"
                      label={`#${questionIndex + 1}`}
                      sx={{
                        flexShrink: 0,
                        fontWeight: 'bold',
                        bgcolor: hasVisibleError
                          ? 'error.main'
                          : 'primary.main',
                        color: 'white',
                      }}
                    />
                    <Typography
                      noWrap
                      variant="body1"
                      fontWeight={500}
                      color={
                        question.question.trim()
                          ? 'text.primary'
                          : 'text.secondary'
                      }
                    >
                      {question.question.trim() || 'Pergunta sem título'}
                    </Typography>
                  </Stack>

                  <Stack
                    direction="row"
                    spacing={0.5}
                    alignItems="center"
                    sx={{ flexShrink: 0 }}
                  >
                    <Chip
                      size="small"
                      variant="outlined"
                      label={`${question.options.length} opções`}
                      sx={{
                        display: { xs: 'none', sm: 'inline-flex' },
                        borderColor:
                          'color-mix(in srgb, var(--app-primary) 35%, transparent)',
                        color: 'primary.main',
                      }}
                    />
                    {hasVisibleError && (
                      <Chip size="small" color="error" label="Pendência" />
                    )}
                  </Stack>
                </AccordionSummary>

                <AccordionDetails sx={{ pt: 2, px: { xs: 1.5, sm: 2 } }}>
                  <Stack spacing={2}>
                    <Stack
                      direction="row"
                      justifyContent="flex-end"
                      spacing={0.5}
                    >
                      <Tooltip title="Mover para cima">
                        <span>
                          <IconButton
                            size="small"
                            disabled={disabled || questionIndex === 0}
                            onClick={() => moveQuestion(questionIndex, -1)}
                            aria-label="Mover pergunta para cima"
                          >
                            <ArrowUp size={18} />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Mover para baixo">
                        <span>
                          <IconButton
                            size="small"
                            disabled={
                              disabled ||
                              questionIndex === editorQuestions.length - 1
                            }
                            onClick={() => moveQuestion(questionIndex, 1)}
                            aria-label="Mover pergunta para baixo"
                          >
                            <ArrowDown size={18} />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Duplicar pergunta">
                        <span>
                          <IconButton
                            size="small"
                            disabled={
                              disabled ||
                              editorQuestions.length >= MAX_QUESTIONS
                            }
                            onClick={() => duplicateQuestion(questionIndex)}
                            aria-label="Duplicar pergunta"
                          >
                            <Copy size={18} />
                          </IconButton>
                        </span>
                      </Tooltip>
                      <Tooltip title="Remover pergunta">
                        <span>
                          <IconButton
                            size="small"
                            color="error"
                            disabled={disabled || editorQuestions.length <= 1}
                            onClick={() => removeQuestion(question.id)}
                            aria-label="Remover pergunta"
                          >
                            <Trash2 size={18} />
                          </IconButton>
                        </span>
                      </Tooltip>
                    </Stack>

                    <TextField
                      fullWidth
                      disabled={disabled}
                      label="Texto da pergunta"
                      value={question.question}
                      error={Boolean(
                        (showValidation && validation.questionError) ||
                        validation.questionTooLong,
                      )}
                      helperText={
                        (showValidation || validation.questionTooLong) &&
                        validation.questionError
                          ? validation.questionError
                          : `${question.question.trim().length}/${MAX_QUESTION_LENGTH}`
                      }
                      onChange={(e) =>
                        updateQuestionText(question.id, e.target.value)
                      }
                    />

                    <Stack spacing={1.25}>
                      {question.options.map((option, optionIndex) => {
                        const isCorrect = question.answer === optionIndex;
                        const optTooLong = Boolean(
                          validation.optionTooLong[optionIndex],
                        );
                        const optError =
                          (showValidation || optTooLong) &&
                          validation.optionErrors[optionIndex];
                        const optLength = option.trim().length;

                        return (
                          <Stack
                            key={`${question.id}-opt-${optionIndex}`}
                            direction="row"
                            spacing={{ xs: 0.5, sm: 1 }}
                            alignItems="flex-start"
                          >
                            <Tooltip title="Marcar como resposta correta">
                              <Radio
                                disabled={disabled}
                                sx={{
                                  mt: 0.5,
                                  p: { xs: 0.5, sm: 1 },
                                  color: 'primary.main',
                                  '&.Mui-checked': { color: 'primary.main' },
                                }}
                                checked={isCorrect}
                                onChange={() =>
                                  setCorrectAnswer(question.id, optionIndex)
                                }
                                slotProps={{
                                  input: {
                                    'aria-label': `Marcar opção ${optionIndex + 1} como correta`,
                                  },
                                }}
                              />
                            </Tooltip>

                            <TextField
                              fullWidth
                              size="small"
                              disabled={disabled}
                              label={
                                isCorrect
                                  ? `Opção ${optionIndex + 1} (Correta)`
                                  : `Opção ${optionIndex + 1}`
                              }
                              value={option}
                              error={Boolean(optError)}
                              helperText={
                                optError ||
                                (optLength >= OPTION_COUNTER_THRESHOLD
                                  ? `${optLength}/${MAX_OPTION_LENGTH}`
                                  : undefined)
                              }
                              sx={
                                isCorrect
                                  ? {
                                      '& .MuiOutlinedInput-root': {
                                        bgcolor: 'rgba(233, 30, 99, 0.04)',
                                      },
                                    }
                                  : undefined
                              }
                              onChange={(e) =>
                                updateOptionText(
                                  question.id,
                                  optionIndex,
                                  e.target.value,
                                )
                              }
                            />

                            <Tooltip title="Remover opção">
                              <span>
                                <IconButton
                                  size="small"
                                  color="error"
                                  sx={{ mt: 0.5 }}
                                  disabled={
                                    disabled || question.options.length <= 2
                                  }
                                  onClick={() =>
                                    removeOption(question.id, optionIndex)
                                  }
                                  aria-label={`Remover opção ${optionIndex + 1}`}
                                >
                                  <Trash2 size={18} />
                                </IconButton>
                              </span>
                            </Tooltip>
                          </Stack>
                        );
                      })}
                    </Stack>

                    <Box>
                      <Button
                        size="small"
                        fitContent
                        disabled={
                          disabled ||
                          question.options.length >= MAX_OPTIONS_PER_QUESTION
                        }
                        icon={<Plus size={16} />}
                        onClick={() => addOption(question.id)}
                      >
                        Adicionar opção
                      </Button>
                    </Box>
                  </Stack>
                </AccordionDetails>
              </Accordion>
            );
          })}
        </Stack>

        <Box display="flex" justifyContent="center">
          <Button
            fitContent
            size="small"
            disabled={disabled || editorQuestions.length >= MAX_QUESTIONS}
            icon={<Plus size={18} />}
            onClick={addQuestion}
          >
            Adicionar pergunta
          </Button>
        </Box>
      </Stack>

      <Dialog
        open={Boolean(pendingImport)}
        onClose={() => setPendingImport(null)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Text fontWeight="bold" variant="h6">
            Importar perguntas do JSON
          </Text>
        </DialogTitle>
        <DialogContent dividers>
          <Text>
            Você já fez alterações na lista atual. Deseja substituir todas as
            perguntas pelas {pendingImport?.length ?? 0} do arquivo ou
            adicioná-las ao final?
          </Text>
        </DialogContent>
        <DialogActions
          sx={{
            flexWrap: 'wrap',
            gap: 1,
            px: 3,
            py: 2,
            '& > :not(style) ~ :not(style)': { ml: 0 },
          }}
        >
          <Button
            size="small"
            fitContent
            onClick={() => setPendingImport(null)}
          >
            Cancelar
          </Button>
          <Button size="small" fitContent onClick={handleImportMerge}>
            Adicionar ao final
          </Button>
          <Button size="small" fitContent onClick={handleImportReplace}>
            Substituir tudo
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmResetDefault}
        onClose={() => setConfirmResetDefault(false)}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle>
          <Text fontWeight="bold" variant="h6">
            Recarregar Perguntas Padrão
          </Text>
        </DialogTitle>
        <DialogContent dividers>
          <Text>
            Suas alterações atuais serão substituídas pelas{' '}
            {DEFAULT_QUESTIONS.length} perguntas padrão. Deseja continuar?
          </Text>
        </DialogContent>
        <DialogActions
          sx={{
            flexWrap: 'wrap',
            gap: 1,
            px: 3,
            py: 2,
            '& > :not(style) ~ :not(style)': { ml: 0 },
          }}
        >
          <Button
            size="small"
            fitContent
            onClick={() => setConfirmResetDefault(false)}
          >
            Cancelar
          </Button>
          <Button size="small" fitContent onClick={applyDefaultQuestions}>
            Confirmar
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
});

QuestionSourceSelector.displayName = 'QuestionSourceSelector';
