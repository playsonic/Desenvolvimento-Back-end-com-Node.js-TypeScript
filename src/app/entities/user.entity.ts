import { Email } from './value-objects/email.vo.js';
import { Password } from './value-objects/password.vo.js';
import { UniqueEntityID } from './value-objects/unique-entity-id.vo.js';

interface UserProps {
	name: string;
	email: Email;
	password: Password;
}

export class User {
	private _id: UniqueEntityID;
	private props: UserProps;
	private _createdAt: Date;
	private _updatedAt: Date;
	private _deletedAt: Date | undefined;

	private constructor(
		{ email, name, password }: UserProps,
		id?: string,
		createdAt?: Date,
		updatedAt?: Date,
		deletedAt?: Date,
	) {
		this._id = UniqueEntityID.create(id);
		this.props = { email, name, password };
		this._createdAt = createdAt ?? new Date();
		this._updatedAt = updatedAt ?? this._createdAt;
		this._deletedAt = deletedAt;
	}

	public static async create(
		{
			name,
			email,
			password,
		}: Omit<UserProps, 'email' | 'password'> & {
			email: string;
			password: string;
		},
		id?: string,
	): Promise<User> {
		const userProps = {
			name,
			email: Email.create(email),
			password: await Password.create(password),
		} satisfies UserProps;

		return new User(userProps, id);
	}

	public static reconstitute(
		{
			email,
			name,
			password,
		}: Omit<UserProps, 'email' | 'password'> & {
			email: string;
			password: string;
		},
		id: string,
		createdAt: Date,
		updatedAt: Date,
		deletedAt?: Date,
	) {
		const userProps = {
			name,
			email: Email.create(email),
			password: Password.createFromHash(password),
		} satisfies UserProps;

		return new User(userProps, id, createdAt, updatedAt, deletedAt);
	}

	public get id(): string {
		return this._id.value;
	}

	public get name() {
		return this.props.name;
	}

	public get email(): string {
		return this.props.email.value;
	}

	public get password(): string {
		return this.props.password.value;
	}

	public get createdAt() {
		return this._createdAt;
	}

	public get updatedAt() {
		return this._updatedAt;
	}

	public get deletedAt() {
		return this._deletedAt;
	}

	public comparePassword(password: string): Promise<boolean> {
		return this.props.password.compare(password);
	}

	private touch() {
		this._updatedAt = new Date();
	}

	public changeName(name: string) {
		this.props.name = name;

		this.touch();
	}

	public changeEmail(email: string) {
		this.props.email = Email.create(email);

		this.touch();
	}

	public async changePassword(plainTextPassword: string) {
		this.props.password = await Password.create(plainTextPassword);

		this.touch();
	}

	public delete() {
		if (this.deletedAt) return;

		this._deletedAt = new Date();

		this.touch();
	}

	public restore() {
		if (!this.deletedAt) return;

		this._deletedAt = undefined;

		this.touch();
	}
}
