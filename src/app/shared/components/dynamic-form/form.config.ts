import { Validators } from "@angular/forms";
import { FieldConfig, Fieldtype } from "../../models";

export const registerForm: FieldConfig[] = [
  {
    name: 'email',
    label: 'Email',
    type: Fieldtype.Email,
    required: true,
    placeholder: 'Enter your email'
  },
  {
    name: 'password',
    label: 'Password',
    type: Fieldtype.Password,
    required: true,
    placeholder: 'Enter your password'
  },
  {
    name: 'confirmPassword',
    label: 'Confirm Password',
    type: Fieldtype.Password,
    required: true,
    placeholder: 'Confirm your password'
  }
]

export const loginForm: FieldConfig[] = [
  {
    name: 'email',
    label: 'Email',
    type: Fieldtype.Email,
    required: true,
    placeholder: 'Enter your email'
  },
  {
    name: 'password',
    label: 'Password',
    type: Fieldtype.Password,
    required: true,
    placeholder: 'Enter your password'
  }
]

export const commentForm: FieldConfig[] = [
  {
    name: 'content',
    label: 'Comment',
    type: Fieldtype.Textarea,
    required: true,
    placeholder: 'Write your comment here...',
    validators: [
      Validators.minLength(1),
      Validators.maxLength(500)
    ]
  }
]

export const postForm: FieldConfig[] = [
  {
    name: 'title',
    label: 'Title',
    type: Fieldtype.Text,
    required: true,
    placeholder: 'Enter post title'
  },
  {
    name: 'content',
    label: 'Content',
    type: Fieldtype.Textarea,
    required: true,
    placeholder: 'Write your post content here...'
  },
  {
    name: 'read_permission',
    label: 'Read Permission',
    type: Fieldtype.Select,
    required: true,
    options: [
      { label: 'Public', value: 'public', selected: true },
      { label: 'Authenticated Users', value: 'authenticated' },
      { label: 'Team Members', value: 'team' },
      { label: 'Author Only', value: 'author' }
    ]
  },
  {
    name: 'write_permission',
    label: 'Write Permission',
    type: Fieldtype.Select,
    required: true,
    options: [
      { label: 'Author Only', value: 'author' },
      { label: 'Team Members', value: 'team', selected: true }
    ]
  }
]
