import { Validators } from "@angular/forms";
import { FieldConfig, Fieldtype } from "../../models";

export const registerForm: FieldConfig[] = [
  // {
  //   name: 'name',
  //   label: 'Name',
  //   type: Fieldtype.Text,
  //   required: false,
  //   placeholder: 'Enter your name',
  // },
  // {
  //   name: 'lastName',
  //   label: 'Last Name',
  //   type: Fieldtype.Text,
  //   required: false,
  //   placeholder: 'Enter your last name'
  // },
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
