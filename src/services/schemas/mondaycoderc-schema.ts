import { z } from 'zod';

export const mondaycodercSchema = z
  .object({
    RUNTIME: z
      .enum(['Python', 'Java', 'Go', 'PHP', 'Ruby', 'Node.js', 'NETCore'], {
        errorMap: () => ({
          message:
            'Invalid Runtime in .mondaycoderc. Supported runtimes are Python, Java, Go, PHP, Ruby, Node.js, NETCore',
        }),
      })
      .optional(),
    RUNTIME_VERSION: z.string().optional(),
  })
  .strict();
