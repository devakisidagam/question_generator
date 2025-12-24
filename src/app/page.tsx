'use client';

import { useRef, useState } from 'react';
import {
  Container,
  Heading,
  Input,
  Button,
  VStack,
  Text,
  Box,
  Card,
  HStack,
  Accordion,
  NumberInput,
} from '@chakra-ui/react';
import { Field } from '~/components/ui/field';

export default function QuestionGenerator() {
  const [topic, setTopic] = useState('');
  const [ageGroup, setAgeGroup] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [subtopics, setSubtopics] = useState<
    { name: string; description: string }[]
  >([]);
  const [error, setError] = useState<string | null>(null);

  const subtopicStates = useRef<
    Record<
      string,
      {
        numQuestions: number;
        loading: boolean;
        questions: any[];
        error: string | null;
      }
    >
  >({});

  const [subtopicStatesTrigger, setSubtopicStatesTrigger] = useState({});

  const updateState = () => {
    setSubtopicStatesTrigger({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim() || !ageGroup.trim()) {
      setError('Topic and Age Group are required');
      return;
    }

    setLoading(true);
    setError(null);
    setSubtopics([]);
    subtopicStates.current = {};

    const formData = new FormData();
    formData.append('topic', topic);
    formData.append('age_group', ageGroup);
    if (file) formData.append('file', file);

    try {
      const res = await fetch('https://sd-adk-864141047382.asia-southeast1.run.app/generate-subtopics', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.detail || 'Something went wrong');

      setSubtopics(data.subtopics);
      updateState();
    } catch (err: any) {
      setError(err.message || 'Failed to generate subtopics');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxW="container.xl" py={10}>
      <Heading as="h1" size="sm" mb={14} textAlign="center" fontSize="3xl" color="blue.600">
        QUESTION GENERATOR
      </Heading>

      <Box maxW="4xl" mx="auto">
        <VStack as="form" onSubmit={handleSubmit} gap={8} align="stretch">
          <Field
            label="Topic"
            orientation="horizontal"
            required
            css={{ '& .chakra-field__label': { minW: '180px', textAlign: 'right' } }}
          >
            <Input
              placeholder="e.g. Our Community"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              size="md"
              bg="white"
              borderRadius="sm"
              _focus={{
                bg: 'white',
                borderColor: 'purple.500',
                boxShadow: '0 0 0 1px var(--chakra-colors-purple-500)',
              }}
            />
          </Field>

          <Field
            label="Age"
            orientation="horizontal"
            required
            css={{ '& .chakra-field__label': { minW: '180px', textAlign: 'right' } }}
          >
            <Input
              placeholder="e.g. 12 years old"
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value)}
              size="md"
              bg="white"
              borderRadius="sm"
              _focus={{
                bg: 'white',
                borderColor: 'purple.500',
                boxShadow: '0 0 0 1px var(--chakra-colors-purple-500)',
              }}
            />
          </Field>

          <Field
            label="Reference PDF (optional)"
            orientation="horizontal"
            css={{ '& .chakra-field__label': { minW: '180px', textAlign: 'right' } }}
          >
            <Input
              type="file"
              accept=".pdf"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              p={2}
              bg="white"
              borderRadius="sm"
              sx={{
                '&::file-selector-button': {
                  bg: 'purple.500',
                  color: 'white',
                  border: 'none',
                  borderRadius: 'sm',
                  px: 4,
                  py: 2,
                  mr: 4,
                  cursor: 'pointer',
                },
              }}
            />
          </Field>

          <Box textAlign="center">
            <Button
              type="submit"
              colorScheme="purple"
              size="lg"
              loading={loading}
              loadingText="Generating..."
              disabled={!topic.trim() || !ageGroup.trim() || loading}
              px={8}
            >
              Generate Subtopics
            </Button>
          </Box>
        </VStack>

        {error && (
          <Box mt={8} p={4} bg="red.50" borderRadius="lg" border="1px solid" borderColor="red.200">
            <Text color="red.600" fontWeight="medium">{error}</Text>
          </Box>
        )}

        {subtopics.length > 0 && (
          <Box mt={12}>
            <Text fontSize="2xl" fontWeight="semibold" mb={6}>
              GENERATED SUBTOPICS
            </Text>

            <VStack gap={6} align="stretch">
              {subtopics.map((subtopic, index) => {
                const subtopicKey = `${subtopic.name}-${index}`;

                if (!subtopicStates.current[subtopicKey]) {
                  subtopicStates.current[subtopicKey] = {
                    numQuestions: 3,
                    loading: false,
                    questions: [],
                    error: null,
                  };
                }

                const state = subtopicStates.current[subtopicKey];

                const handleGenerateQuestions = async () => {
                  if (state.loading) return;

                  state.loading = true;
                  state.error = null;
                  state.questions = [];
                  updateState();

                  const formData = new FormData();
                  formData.append('topic', topic);
                  formData.append('age_group', ageGroup);
                  formData.append('subtopic', subtopic.name);
                  formData.append('subtopic_description', subtopic.description);
                  formData.append('num_questions', state.numQuestions.toString());
                  if (file) formData.append('file', file);

                  console.log('=== Sending to /generate-questions ===');
                  console.log('topic:', topic);
                  console.log('age_group:', ageGroup);
                  console.log('subtopic:', subtopic.name);
                  console.log('subtopic_description:', subtopic.description);
                  console.log('num_questions:', state.numQuestions);

                  try {
                    const res = await fetch('https://sd-adk-864141047382.asia-southeast1.run.app/generate-questions', {
                      method: 'POST',
                      body: formData,
                    });

                    const data = await res.json();
                    if (!res.ok) throw new Error(data.detail || 'Failed to generate questions');

                    state.questions = data.subtopic_questions[0]?.questions || [];
                  } catch (err: any) {
                    state.error = err.message || 'Failed to generate questions';
                  } finally {
                    state.loading = false;
                    updateState();
                  }
                };

                return (
                  <Card.Root
                    key={subtopicKey}
                    bg="white"
                    shadow="md"
                    borderRadius="xl"
                    overflow="hidden"
                    transition="all 0.2s"
                    _hover={{ shadow: 'lg', transform: 'translateY(-4px)' }}
                  >
                    <Card.Header bg="blue.400" py={4}>
                      <Text fontSize="lg" fontWeight="bold" color="white">
                        {subtopic.name}
                      </Text>
                    </Card.Header>

                    <Card.Body py={6}>
                      <VStack align="start" gap={6}>
                        <Text color="gray.700" lineHeight="1.7">
                          {subtopic.description}
                        </Text>

                        <Box width="full">
                          <Text fontSize="sm" fontWeight="medium" mb={2} color="gray.600">
                            Number of Questions
                          </Text>
                          <NumberInput.Root
                            value={state.numQuestions}
                            min={1}
                            max={10}
                            width="200px"
                            onValueChange={(details) => {
                              state.numQuestions = details.valueAsNumber;
                              updateState();
                            }}
                          >
                            <NumberInput.Control>
                              <NumberInput.IncrementTrigger />
                              <NumberInput.DecrementTrigger />
                            </NumberInput.Control>
                            <NumberInput.Input />
                          </NumberInput.Root>
                        </Box>

                        <Button
                          colorScheme="purple"
                          size="md"
                          width={{ base: 'full', sm: 'auto' }}
                          loading={state.loading}
                          loadingText="Generating..."
                          onClick={handleGenerateQuestions}
                        >
                          Generate Questions
                        </Button>

                        {state.error && (
                          <Box p={3} bg="red.50" borderRadius="md" width="full">
                            <Text color="red.600" fontSize="sm">{state.error}</Text>
                          </Box>
                        )}

                        {state.questions.length > 0 && (
                          <Accordion.Root
                            collapsible={true}
                            multiple={false}
                            defaultValue={['question-0']}
                            mt={6}
                            width="full"
                            size={'sm'}
                          >
                            {state.questions.map((q: any, qIdx: number) => (
                              <Accordion.Item key={qIdx} value={`question-${qIdx}`} mb={4}>
                                <Accordion.ItemTrigger
                                  bg="gray.50"
                                  borderRadius="lg"
                                  _hover={{ bg: 'gray.100' }}
                                  _expanded={{ bg: 'purple.50', borderBottomRadius: '0' }}
                                  px={6}
                                  py={4}
                                  fontSize="md"
                                  fontWeight="semibold"
                                >
                                  <Box flex="1" textAlign="left">
                                    Question {qIdx + 1}
                                  </Box>
                                  <Accordion.ItemIndicator />
                                </Accordion.ItemTrigger>

                                <Accordion.ItemContent>
                                  <Accordion.ItemBody
                                    pt={6}
                                    pb={8}
                                    bg="white"
                                    border="1px solid"
                                    borderColor="purple.100"
                                    borderTop="none"
                                    borderBottomRadius="lg"
                                  >
                                    {/* Shift entire question content to the right */}
                                    <Box pl={8}>  {/* Adjust pl={6} to pl={12} if you want more indent */}
                                      <VStack align="start" gap={8}>
                                        {/* Story Text */}
                                        <Text fontStyle="italic" color="gray.800" lineHeight="1.8">
                                          "{q.question_text}"
                                        </Text>

                                        {/* Nested Reasoning Accordion (with blue theme as before) */}
                                        <Accordion.Root collapsible={true} width="full" size={'sm'}>
                                          <Accordion.Item value="reasoning">
                                            <Accordion.ItemTrigger
                                              bg="gray.50"
                                              borderRadius="md"
                                              _hover={{ bg: 'gray.100' }}
                                              _expanded={{ bg: 'blue.50', borderBottomRadius: '0' }}
                                              px={6}
                                              py={4}
                                              fontSize="sm"
                                              fontWeight="semibold"
                                              color="blue.800"
                                            >
                                              <Box flex="1" textAlign="left">
                                                View Reasoning
                                              </Box>
                                              <Accordion.ItemIndicator />
                                            </Accordion.ItemTrigger>

                                            <Accordion.ItemContent>
                                              <Accordion.ItemBody pt={6} pb={6}>
                                                {/* Nested reasoning content also slightly indented */}
                                                <Box pl={6}>
                                                  <VStack align="start" gap={6}>
                                                    {/* Concept Chain */}
                                                    <Box>
                                                      <Text fontSize="sm" fontWeight="semibold" color="gray.600" mb={2}>
                                                        CONCEPT CHAIN
                                                      </Text>
                                                      <HStack gap={2} flexWrap="wrap">
                                                        {q.reasoning.concept_chain.map((concept: string, i: number) => (
                                                          <HStack key={i} gap={1} align="center">
                                                            <Text fontSize="sm" color="blue.800" fontWeight="medium">
                                                              {concept}
                                                            </Text>
                                                            {i < q.reasoning.concept_chain.length - 1 && (
                                                              <Text fontSize="lg" color="blue.500">→</Text>
                                                            )}
                                                          </HStack>
                                                        ))}
                                                      </HStack>
                                                    </Box>

                                                    {/* Cognitive Skills Targeted */}
                                                    <Box>
                                                      <Text fontSize="sm" fontWeight="semibold" color="gray.600" mb={2}>
                                                        COGNITIVE SKILLS TARGETED
                                                      </Text>
                                                      <HStack gap={2} flexWrap="wrap">
                                                        {q.reasoning.cognitive_skill.map((skill: string) => (
                                                          <Box
                                                            key={skill}
                                                            px={3}
                                                            py={1}
                                                            bg="blue.100"
                                                            color="blue.800"
                                                            borderRadius="full"
                                                            fontSize="sm"
                                                            fontWeight="medium"
                                                          >
                                                            {skill}
                                                          </Box>
                                                        ))}
                                                      </HStack>
                                                    </Box>

                                                    {/* Pedagogical Rationale - Yellow box, label outside */}
                                                    <Box width="full">
                                                      <Text fontSize="sm" fontWeight="semibold" color="gray.600" mb={3} textTransform="uppercase" letterSpacing="wide">
                                                        PEDAGOGICAL RATIONALE
                                                      </Text>
                                                      <Box
                                                        p={5}
                                                        bg="yellow.50"
                                                        borderLeft="5px solid"
                                                        borderColor="orange.400"
                                                        borderRadius="lg"
                                                        boxShadow="sm"
                                                      >
                                                        <Text fontSize="md" color="gray.700" lineHeight="1.7">
                                                          {q.reasoning.pedagogical_rationale}
                                                        </Text>
                                                      </Box>
                                                    </Box>

                                                    {/* Scores */}
                                                    <Text fontSize="xs" color="gray.500">
                                                      Scores → Depth: {q.scores.question_depth} | Openness: {q.scores.openness} | 
                                                      Imagination: {q.scores.imagination_stretch} | Real-world: {q.scores.real_world_anchoring}
                                                    </Text>
                                                  </VStack>
                                                </Box>
                                              </Accordion.ItemBody>
                                            </Accordion.ItemContent>
                                          </Accordion.Item>
                                        </Accordion.Root>
                                      </VStack>
                                    </Box>
                                  </Accordion.ItemBody>
                                </Accordion.ItemContent>
                              </Accordion.Item>
                            ))}
                          </Accordion.Root>
                        )}
                      </VStack>
                    </Card.Body>
                  </Card.Root>
                );
              })}
            </VStack>
          </Box>
        )}
      </Box>
    </Container>
  );
}