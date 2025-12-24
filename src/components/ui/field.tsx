import { Field as ArkField } from '@ark-ui/react';
import { Box, Text } from '@chakra-ui/react';

interface FieldProps {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}

export function Field({ label, required, children }: FieldProps) {
  return (
    <ArkField.Root>
      <Box display="flex" alignItems="center" gap={6}>
        <ArkField.Label>
          <Text fontWeight="medium">
            {label} {required && '*'}
          </Text>
        </ArkField.Label>
        <Box flex="1">{children}</Box>
      </Box>
    </ArkField.Root>
  );
}
