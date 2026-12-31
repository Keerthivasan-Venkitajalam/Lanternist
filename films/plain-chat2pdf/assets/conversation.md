---
title: "Why sunsets turn red"
source: ChatGPT
url: "https://chatgpt.com/c/sunset"
model: "gpt-5"
created: 2026-12-30T17:42:00Z
tags: [ai-chat, chatgpt]
exported: 2026-12-30T23:18:28.711Z
---

# Why sunsets turn red

## You

Why is the sunset red? Show me the maths, and something I can run.

## ChatGPT

## Blue light gets lost first

Air scatters short waves far more than long ones. Rayleigh found that the strength of scattering grows with the **fourth power** of frequency:

$$ I(\lambda) = I_0 \, \frac{8\pi^4 \alpha^2}{\lambda^4 R^2} \left(1 + \cos^2\theta\right) $$

So compare blue with red:

| Colour | Wavelength | Scattered |
|:--|--:|--:|
| Blue | 450 nm | 4.4× |
| Green | 530 nm | 2.3× |
| Red | 650 nm | 1× |

```python
def scattering(nm, red=650):
    """How much more than red light."""
    return (red / nm) ** 4

print(round(scattering(450), 1))  # 4.4
```

```mermaid
flowchart LR
  S([Sunlight]) --> P[Long path through air]
  P --> B[Blue scatters away]
  P --> R([Red reaches you])
```

At sunset the light crosses about **38 times** more air than at noon, so the blue is gone before it arrives.

## You

Then why is the sky blue at noon?

## ChatGPT

Same physics, seen from the side. The blue that leaves the sunbeam is *scattered into the sky*, and reaches your eyes from every direction.

> The sunset is what is left over. The blue sky is what was taken out.
